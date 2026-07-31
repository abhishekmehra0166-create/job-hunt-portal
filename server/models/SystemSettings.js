const mongoose = require('mongoose');

/**
 * Singleton document (there should only ever be one). Use
 * SystemSettings.getSettings() rather than .find() to fetch/create it.
 */
const systemSettingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'Job Hunt' },
    siteTagline: { type: String, default: 'Find your next opportunity' },
    maintenanceMode: { type: Boolean, default: false },

    homepageBanners: [
      {
        title: { type: String, trim: true },
        subtitle: { type: String, trim: true },
        image: {
          url: { type: String },
          publicId: { type: String },
        },
        ctaText: { type: String, trim: true },
        ctaLink: { type: String, trim: true },
        isActive: { type: Boolean, default: true },
        displayOrder: { type: Number, default: 0 },
      },
    ],

    featuredCompanies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Company' }],

    contactEmail: { type: String, trim: true },
    contactPhone: { type: String, trim: true },
    socialLinks: {
      facebook: { type: String, trim: true },
      twitter: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      instagram: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

systemSettingsSchema.statics.getSettings = async function getSettings() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('SystemSettings', systemSettingsSchema);
