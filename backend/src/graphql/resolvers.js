const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  Role,
  Gender,
  AcademicYear,
  CasePriority,
  CaseStatus,
  CounselingCategory,
  User,
  Student,
  CounselingCase,
} = require('../models');

const resolvers = {
  Query: {
    ping: () => 'SIMBK GraphQL OK',
    lookups: async () => ({
      roles: await Role.findAll(),
      genders: await Gender.findAll(),
      academicYears: await AcademicYear.findAll(),
      priorities: await CasePriority.findAll(),
      statuses: await CaseStatus.findAll(),
      categories: await CounselingCategory.findAll(),
    }),
    students: () => Student.findAll({ include: ['gender'] }),
    cases: () =>
      CounselingCase.findAll({
        include: ['student', 'category', 'status', 'priority'],
      }),
  },
  Mutation: {
    register: async (_, args) => {
      if (!args.email.includes('@')) throw new Error('Email tidak valid');
      if (args.password.length < 6) throw new Error('Password minimal 6 karakter');

      const exists = await User.findOne({ where: { email: args.email } });
      if (exists) throw new Error('Email sudah terdaftar');

      const hashedPassword = await bcrypt.hash(args.password, 10);
      const user = await User.create({
        ...args,
        role_id: Number(args.role_id),
        password: hashedPassword,
        is_active: 1,
      });

      const fullUser = await User.findByPk(user.id, { include: ['role'] });
      const token = jwt.sign(
        { id: user.id, role: fullUser.role?.name },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      return { token, user: fullUser };
    },

    login: async (_, { email, password }) => {
      const user = await User.findOne({ where: { email }, include: ['role'] });
      if (!user) throw new Error('Email atau password salah');

      const ok = await bcrypt.compare(password, user.password);
      if (!ok) throw new Error('Email atau password salah');

      const token = jwt.sign(
        { id: user.id, role: user.role?.name },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      return { token, user };
    },

    createStudent: async (_, args) => {
      if (!args.name || args.name.trim().length < 2) {
        throw new Error('Nama siswa wajib diisi');
      }
      const created = await Student.create({
        ...args,
        gender_id: args.gender_id ? Number(args.gender_id) : null,
      });
      return Student.findByPk(created.id, { include: ['gender'] });
    },

    deleteStudent: async (_, { id }) => {
      const row = await Student.findByPk(id);
      if (!row) return false;
      await row.destroy();
      return true;
    },

    createCase: async (_, args) => {
      if (!args.title || args.title.trim().length < 3) {
        throw new Error('Judul kasus minimal 3 karakter');
      }
      const created = await CounselingCase.create({
        ...args,
        student_id: Number(args.student_id),
        category_id: Number(args.category_id),
        status_id: Number(args.status_id),
        priority_id: args.priority_id ? Number(args.priority_id) : null,
      });
      return CounselingCase.findByPk(created.id, {
        include: ['student', 'category', 'status', 'priority'],
      });
    },

    deleteCase: async (_, { id }) => {
      const row = await CounselingCase.findByPk(id);
      if (!row) return false;
      await row.destroy();
      return true;
    },
  },
};

module.exports = resolvers;