const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { ROLES, RECRUITER_STATUS } = require('../utils/constants');

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, trim: true, required: true },
    institution: { type: String, trim: true, required: true },
    fieldOfStudy: { type: String, trim: true },
    startYear: { type: Number },
    endYear: { type: Number },
    grade: { type: String, trim: true },
  },
  { _id: true, timestamps: false }
);

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    company: { type: String, trim: true, required: true },
    location: { type: String, trim: true },
    startDate: { type: Date },
    endDate: { type: Date },
    currentlyWorking: { type: Boolean, default: false },
    description: { type: String, trim: true, maxlength: 2000 },
  },
  { _id: true, timestamps: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    description: { type: String, trim: true, maxlength: 2000 },
    link: { type: String, trim: true },
    techStack: [{ type: String, trim: true }],
  },
  { _id: true, timestamps: false }
);

const certificateSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    issuedBy: { type: String, trim: true },
    issueDate: { type: Date },
    credentialUrl: { type: String, trim: true },
  },
  { _id: true, timestamps: false }
);

const resumeSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true }, // cloudinary public_id, needed for deletion
    fileName: { type: String, required: true },
    fileType: { type: String, enum: ['pdf', 'doc', 'docx'], required: true },
    isDefault: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true, timestamps: false }
);

const userSchema = new mongoose.Schema(
  {
    // ---------- Core identity ----------
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[0-9]{7,15}$/, 'Please provide a valid phone number'],
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      required: true,
      default: ROLES.CANDIDATE,
    },

    // ---------- Account state ----------
    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }, // false = deactivated by self
    isBlocked: { type: Boolean, default: false }, // true = blocked by admin
    blockedReason: { type: String, trim: true },

    // ---------- Recruiter-only approval workflow ----------
    recruiterStatus: {
      type: String,
      enum: Object.values(RECRUITER_STATUS),
      default: undefined, // only set for recruiters
    },
    recruiterRejectionReason: { type: String, trim: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },

    // ---------- OTP / password reset ----------
    otp: { type: String, select: false },
    otpExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    passwordChangedAt: { type: Date, select: false },

    // ---------- Candidate profile ----------
    profilePhoto: {
      url: { type: String },
      publicId: { type: String },
    },
    bio: { type: String, trim: true, maxlength: 1000 },
    location: { type: String, trim: true },
    skills: [{ type: String, trim: true }],
    languages: [{ type: String, trim: true }],
    github: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    portfolio: { type: String, trim: true },
    education: [educationSchema],
    experience: [experienceSchema],
    projects: [projectSchema],
    certificates: [certificateSchema],
    resumes: [resumeSchema],
    profileCompletion: { type: Number, default: 0, min: 0, max: 100 },

    // ---------- Candidate job interactions ----------
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
    recentlyViewedJobs: [
      {
        job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
        viewedAt: { type: Date, default: Date.now },
      },
    ],

    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// ---------------- Indexes ----------------
userSchema.index({ role: 1 });
userSchema.index({ recruiterStatus: 1 });
userSchema.index({ name: 'text', email: 'text' });

// ---------------- Hooks ----------------
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) {
    // subtract 1s to avoid JWT iat race condition
    this.passwordChangedAt = Date.now() - 1000;
  }
  next();
});

// ---------------- Instance methods ----------------
userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.generateOTP = function generateOTP() {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = crypto.createHash('sha256').update(otp).digest('hex');
  this.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
  return otp; // plain OTP returned for emailing; hashed version stored
};

userSchema.methods.verifyOTP = function verifyOTP(candidateOtp) {
  const hashed = crypto.createHash('sha256').update(candidateOtp).digest('hex');
  return hashed === this.otp && this.otpExpires > Date.now();
};

userSchema.methods.generatePasswordResetToken = function generatePasswordResetToken() {
  const resetToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.passwordResetExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
  return resetToken;
};

userSchema.methods.changedPasswordAfter = function changedPasswordAfter(jwtTimestamp) {
  if (!this.passwordChangedAt) return false;
  const changedTimestamp = Math.floor(this.passwordChangedAt.getTime() / 1000);
  return jwtTimestamp < changedTimestamp;
};

userSchema.methods.calculateProfileCompletion = function calculateProfileCompletion() {
  const fields = [
    !!this.profilePhoto?.url,
    !!this.bio,
    !!this.location,
    this.skills?.length > 0,
    this.education?.length > 0,
    this.experience?.length > 0,
    this.projects?.length > 0,
    this.resumes?.length > 0,
    !!this.github || !!this.linkedin || !!this.portfolio,
    !!this.phone,
  ];
  const completed = fields.filter(Boolean).length;
  this.profileCompletion = Math.round((completed / fields.length) * 100);
  return this.profileCompletion;
};

// Never leak sensitive fields even if accidentally selected
userSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.otp;
  delete obj.otpExpires;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
