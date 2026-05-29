export interface EmailProvider {
  send(params: { to: string; subject: string; text: string }): Promise<void>;
}

export class ConsoleEmailProvider implements EmailProvider {
  async send(params: { to: string; subject: string; text: string }) {
    // eslint-disable-next-line no-console
    console.log("[email]", params);
  }
}

export function emailProvider(): EmailProvider {
  // MVP: console provider. Swap with Resend/Nodemailer later.
  return new ConsoleEmailProvider();
}

