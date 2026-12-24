/**
 * Demo settings. Everything here is invented for the demo and must be confirmed
 * with the jeweller (and their accountant, for tax) before a real launch.
 */
export const demoConfig = {
  /** The OTP is always this code in the demo. It is shown as a hint on the OTP screen. */
  otp: '123456',
  otpLength: 6,
  otpResendSeconds: 30,

  /** Simulated network delay for login, KYC and bookings, in milliseconds */
  networkDelayMs: 700,
  /** Simulated payment processing time, in milliseconds */
  paymentProcessingMs: 2000,

  /**
   * GST on jewellery, as a percentage of (gold value + making charge + stone charge).
   * DEMO SETTING: to be confirmed by the jeweller's accountant.
   */
  gstPercent: 3,

  /** Monthly schemes run for this many instalments */
  schemeInstalments: 11,

  /** Time shown on the seeded rate board: "Updated today, 10:30 AM" */
  seededRateTime: { hour: 10, minute: 30 },

  /** How many days ahead customers can book a store visit */
  visitDaysAhead: 10,
  visitSlots: ['11:00 AM', '12:30 PM', '2:00 PM', '3:30 PM', '5:00 PM', '6:30 PM'],
} as const;
