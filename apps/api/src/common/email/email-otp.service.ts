import * as net from 'net';
import * as tls from 'tls';
import { ServiceUnavailableException } from '@nestjs/common';

export class EmailOtpService {
  /**
   * Sends a 6-digit account deletion verification OTP to the devotee's registered email.
   * Supports RESEND_API_KEY (HTTPS) or SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS (TLS/STARTTLS).
   */
  static async sendDeletionOtpEmail(
    toEmail: string,
    otp: string,
    fullName?: string | null,
  ): Promise<void> {
    const cleanEmail = String(toEmail || '').trim().toLowerCase();
    const displayName = (fullName || 'Devotee').trim();
    const subject = 'Saranam Ayyappa - Account Deletion Verification OTP';
    const textBody = [
      `Swamiye Saranam Ayyappa, ${displayName}!`,
      '',
      `Your 6-digit OTP to verify your account deletion request is: ${otp}`,
      '',
      'This code expires in 5 minutes. If you did not request this, please ignore this email.',
    ].join('\r\n');
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; color: #173D32; max-width: 520px; margin: 0 auto; padding: 20px; border: 1px solid #e5d8b8; border-radius: 12px;">
        <h2 style="margin-top: 0; color: #173D32;">Swamiye Saranam Ayyappa</h2>
        <p>Dear ${displayName},</p>
        <p>Use the following 6-digit OTP to confirm your account deletion request:</p>
        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 20px; background: #fbf5e6; border: 1px solid #d4ae60; border-radius: 8px; text-align: center; color: #123d30; margin: 16px 0;">
          ${otp}
        </div>
        <p style="font-size: 13px; color: #555;">This OTP expires in 5 minutes. If you did not request account deletion, you can safely ignore this email.</p>
      </div>
    `;

    // 1. Resend HTTPS API if configured
    const resendKey = (process.env.RESEND_API_KEY || '').trim();
    if (resendKey) {
      const fromAddr = (process.env.SMTP_FROM || process.env.EMAIL_FROM || 'Saranam Ayyappa <noreply@saranamayyappa.in>').trim();
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [cleanEmail],
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        throw new ServiceUnavailableException(`Failed to send OTP email: ${errText || resp.statusText}`);
      }
      return;
    }

    // 2. Direct SMTP (TLS port 465 or STARTTLS/plain port 587/25)
    const smtpHost = (process.env.SMTP_HOST || '').trim();
    const smtpUser = (process.env.SMTP_USER || '').trim();
    const smtpPass = (process.env.SMTP_PASS || '').trim();
    const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10) || 465;
    const fromEmail = (process.env.SMTP_FROM || smtpUser || 'noreply@saranamayyappa.in').trim();

    if (smtpHost && smtpUser && smtpPass) {
      await this.sendViaSmtp({
        host: smtpHost,
        port: smtpPort,
        user: smtpUser,
        pass: smtpPass,
        from: fromEmail,
        to: cleanEmail,
        subject,
        textBody,
      });
      return;
    }

    if (process.env.NODE_ENV === 'production') {
      throw new ServiceUnavailableException(
        'Email verification service is not configured. Please set SMTP_HOST/SMTP_USER/SMTP_PASS or RESEND_API_KEY.',
      );
    }

    // Non-production local development notice (KeyedOtpManager holds the challenge)
    console.log(`[EmailOtpService] Dev mode deletion OTP generated for ${cleanEmail}`);
  }

  private static sendViaSmtp(cfg: {
    host: string;
    port: number;
    user: string;
    pass: string;
    from: string;
    to: string;
    subject: string;
    textBody: string;
  }): Promise<void> {
    return new Promise((resolve, reject) => {
      const useImplicitTls = cfg.port === 465;
      let socket: net.Socket | tls.TLSSocket = useImplicitTls
        ? tls.connect({ host: cfg.host, port: cfg.port, servername: cfg.host, timeout: 15000 })
        : net.connect({ host: cfg.host, port: cfg.port, timeout: 15000 });

      let buffer = '';
      let step = 0;
      let settled = false;

      const finish = (err?: Error) => {
        if (settled) return;
        settled = true;
        try {
          socket.destroy();
        } catch {}
        if (err) reject(err);
        else resolve();
      };

      const writeLine = (line: string) => {
        socket.write(`${line}\r\n`);
      };

      const attachHandlers = (sock: net.Socket | tls.TLSSocket) => {
        sock.on('error', (err) => finish(err));
        sock.on('timeout', () => finish(new Error('SMTP connection timed out')));
        sock.on('data', (chunk) => {
          buffer += chunk.toString('utf8');
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (!line) continue;
            // Wait for final line of multi-line SMTP response (code followed by space)
            if (/^\d{3}-/.test(line)) continue;
            const code = parseInt(line.slice(0, 3), 10);
            if (Number.isNaN(code) || code >= 400) {
              return finish(new Error(`SMTP error (${line})`));
            }
            if (step === 0 && code === 220) {
              step = 1;
              writeLine(`EHLO ${cfg.host}`);
            } else if (step === 1 && code === 250) {
              if (!useImplicitTls && !(sock instanceof tls.TLSSocket)) {
                step = 10;
                writeLine('STARTTLS');
              } else {
                step = 2;
                writeLine('AUTH LOGIN');
              }
            } else if (step === 10 && code === 220) {
              step = 11;
              const upgraded = tls.connect({ socket: sock, servername: cfg.host, timeout: 15000 });
              socket = upgraded;
              attachHandlers(upgraded);
              writeLine(`EHLO ${cfg.host}`);
            } else if (step === 11 && code === 250) {
              step = 2;
              writeLine('AUTH LOGIN');
            } else if (step === 2 && code === 334) {
              step = 3;
              writeLine(Buffer.from(cfg.user, 'utf8').toString('base64'));
            } else if (step === 3 && code === 334) {
              step = 4;
              writeLine(Buffer.from(cfg.pass, 'utf8').toString('base64'));
            } else if (step === 4 && code === 235) {
              step = 5;
              writeLine(`MAIL FROM:<${cfg.from}>`);
            } else if (step === 5 && code === 250) {
              step = 6;
              writeLine(`RCPT TO:<${cfg.to}>`);
            } else if (step === 6 && (code === 250 || code === 251)) {
              step = 7;
              writeLine('DATA');
            } else if (step === 7 && code === 354) {
              step = 8;
              const msg = [
                `From: "Saranam Ayyappa" <${cfg.from}>`,
                `To: <${cfg.to}>`,
                `Subject: ${cfg.subject}`,
                'MIME-Version: 1.0',
                'Content-Type: text/plain; charset=utf-8',
                '',
                cfg.textBody,
                '.',
              ].join('\r\n');
              writeLine(msg);
            } else if (step === 8 && code === 250) {
              step = 9;
              writeLine('QUIT');
              finish();
            }
          }
        });
      };

      attachHandlers(socket);
    });
  }
}
