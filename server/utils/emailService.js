export async function sendVerificationEmail(email, token) {
  const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?token=${token}`;
  console.log(`[EMAIL] Verification for ${email}: ${link}`);
  return { sent: true, link };
}

export async function sendPasswordResetEmail(email, token) {
  const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
  console.log(`[EMAIL] Password reset for ${email}: ${link}`);
  return { sent: true, link };
}
