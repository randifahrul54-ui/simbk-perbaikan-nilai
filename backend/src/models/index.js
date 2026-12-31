const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const baseOpts = {
  freezeTableName: true,
  timestamps: true,
  paranoid: true,
  createdAt: 'create_at',
  updatedAt: 'update_at',
  deletedAt: 'delete_at',
};

const Role = sequelize.define('Role', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'roles' });

const Gender = sequelize.define('Gender', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(50), allowNull: false },
  description: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'genders' });

const AcademicYear = sequelize.define('AcademicYear', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  start_date: { type: DataTypes.DATEONLY },
  end_date: { type: DataTypes.DATEONLY },
  is_active: { type: DataTypes.TINYINT(1), defaultValue: 0 },
}, { ...baseOpts, tableName: 'academic_years' });

const CasePriority = sequelize.define('CasePriority', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  level: { type: DataTypes.INTEGER },
  description: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'case_priorities' });

const CaseStatus = sequelize.define('CaseStatus', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'case_statuses' });

const CounselingCategory = sequelize.define('CounselingCategory', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'counseling_categories' });

const CounselingMethod = sequelize.define('CounselingMethod', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'counseling_methods' });

const SessionOutcome = sequelize.define('SessionOutcome', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'session_outcomes' });

const ReferralSource = sequelize.define('ReferralSource', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'referral_sources' });

const User = sequelize.define('User', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  role_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  name: { type: DataTypes.STRING(150), allowNull: false },
  username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
  phone: { type: DataTypes.STRING(30) },
  is_active: { type: DataTypes.TINYINT(1), defaultValue: 1 },
}, { ...baseOpts, tableName: 'users' });

const Teacher = sequelize.define('Teacher', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.BIGINT.UNSIGNED },
  nip: { type: DataTypes.STRING(50) },
  name: { type: DataTypes.STRING(150), allowNull: false },
  gender_id: { type: DataTypes.BIGINT.UNSIGNED },
  phone: { type: DataTypes.STRING(30) },
  address: { type: DataTypes.TEXT },
  specialization: { type: DataTypes.STRING(150) },
}, { ...baseOpts, tableName: 'teachers' });

const Student = sequelize.define('Student', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.BIGINT.UNSIGNED },
  nis: { type: DataTypes.STRING(50) },
  nisn: { type: DataTypes.STRING(50) },
  name: { type: DataTypes.STRING(150), allowNull: false },
  gender_id: { type: DataTypes.BIGINT.UNSIGNED },
  birth_place: { type: DataTypes.STRING(100) },
  birth_date: { type: DataTypes.DATEONLY },
  phone: { type: DataTypes.STRING(30) },
  address: { type: DataTypes.TEXT },
  parent_name: { type: DataTypes.STRING(150) },
  parent_phone: { type: DataTypes.STRING(30) },
  parent_address: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'students' });

const Classroom = sequelize.define('Classroom', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  grade_level: { type: DataTypes.STRING(30) },
  academic_year_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  homeroom_teacher_id: { type: DataTypes.BIGINT.UNSIGNED },
  description: { type: DataTypes.TEXT },
}, { ...baseOpts, tableName: 'classrooms' });

const CounselingCase = sequelize.define('CounselingCase', {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  case_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  student_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  category_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  status_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  priority_id: { type: DataTypes.BIGINT.UNSIGNED },
  referral_source_id: { type: DataTypes.BIGINT.UNSIGNED },
  counselor_id: { type: DataTypes.BIGINT.UNSIGNED },
  reported_by: { type: DataTypes.BIGINT.UNSIGNED },
  title: { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT },
  incident_date: { type: DataTypes.DATEONLY },
  reported_date: { type: DataTypes.DATEONLY },
  resolution_date: { type: DataTypes.DATEONLY },
}, { ...baseOpts, tableName: 'counseling_cases' });

User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });
Role.hasMany(User, { foreignKey: 'role_id' });
Teacher.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Teacher.belongsTo(Gender, { foreignKey: 'gender_id', as: 'gender' });
Student.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Student.belongsTo(Gender, { foreignKey: 'gender_id', as: 'gender' });
Classroom.belongsTo(AcademicYear, { foreignKey: 'academic_year_id', as: 'academicYear' });
Classroom.belongsTo(Teacher, { foreignKey: 'homeroom_teacher_id', as: 'homeroomTeacher' });
CounselingCase.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
CounselingCase.belongsTo(CounselingCategory, { foreignKey: 'category_id', as: 'category' });
CounselingCase.belongsTo(CaseStatus, { foreignKey: 'status_id', as: 'status' });
CounselingCase.belongsTo(CasePriority, { foreignKey: 'priority_id', as: 'priority' });
CounselingCase.belongsTo(ReferralSource, { foreignKey: 'referral_source_id', as: 'referralSource' });
CounselingCase.belongsTo(Teacher, { foreignKey: 'counselor_id', as: 'counselor' });

module.exports = {
  sequelize,
  Role,
  Gender,
  AcademicYear,
  CasePriority,
  CaseStatus,
  CounselingCategory,
  CounselingMethod,
  SessionOutcome,
  ReferralSource,
  User,
  Teacher,
  Student,
  Classroom,
  CounselingCase,
};