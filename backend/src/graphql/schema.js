const typeDefs = /* GraphQL */ `
  type Role { id: ID!, name: String!, description: String }
  type Gender { id: ID!, name: String! }
  type AcademicYear { id: ID!, name: String!, is_active: Int }
  type CasePriority { id: ID!, name: String!, level: Int }
  type CaseStatus { id: ID!, name: String! }
  type CounselingCategory { id: ID!, name: String! }

  type User {
    id: ID!
    name: String!
    username: String!
    email: String!
    phone: String
    is_active: Int!
    role: Role
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Student {
    id: ID!
    nis: String
    nisn: String
    name: String!
    phone: String
    address: String
    gender: Gender
  }

  type CounselingCase {
    id: ID!
    case_number: String!
    title: String!
    description: String
    student: Student
    category: CounselingCategory
    status: CaseStatus
    priority: CasePriority
  }

  type Query {
    ping: String!
    lookups: LookupBundle!
    students: [Student!]!
    cases: [CounselingCase!]!
  }

  type LookupBundle {
    roles: [Role!]!
    genders: [Gender!]!
    academicYears: [AcademicYear!]!
    priorities: [CasePriority!]!
    statuses: [CaseStatus!]!
    categories: [CounselingCategory!]!
  }

  type Mutation {
    register(
      role_id: ID!
      name: String!
      username: String!
      email: String!
      password: String!
      phone: String
    ): AuthPayload!

    login(email: String!, password: String!): AuthPayload!

    createStudent(
      name: String!
      nis: String
      nisn: String
      gender_id: ID
      phone: String
      address: String
    ): Student!

    deleteStudent(id: ID!): Boolean!

    createCase(
      case_number: String!
      student_id: ID!
      category_id: ID!
      status_id: ID!
      priority_id: ID
      title: String!
      description: String
    ): CounselingCase!

    deleteCase(id: ID!): Boolean!
  }
`;

module.exports = typeDefs;