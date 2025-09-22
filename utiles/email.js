const nodemailer = require('nodemailer');
const pug = require('pug');
const htmlToText = require('html-to-text');

module.exports = class Email {
  constructor(user, url) {
    this.firstname = user.name.split(' ')[0];
    this.from = `"Amine Dahmani" <${process.env.Email_from}>`;
    this.to = user.email;
    this.url = url;
  }

  newTransport() {
    if (process.env.NODE_ENV === 'production') {
      // À compléter avec le transporteur de production
      return nodemailer.createTransport({
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: {
          user: process.env.SendGrid_Username,
          pass: process.env.SendGrid_Password,
        },
      });
    }

    return nodemailer.createTransport({
      host: process.env.Email_host,
      port: process.env.Email_port,
      auth: {
        user: process.env.Email_user,
        pass: process.env.Email_pass,
      },
    });
  }

  async send(template, subject) {
    const html = pug.renderFile(
      `${__dirname}/../views/emails/${template}.pug`,
      {
        firstName: this.firstname,
        url: this.url,
        subject,
      },
    );

    const mailOption = {
      from: this.from,
      to: this.to,
      subject,
      html,
      text: htmlToText.convert(html),
    };

    const t = this.newTransport();
    /* console.log(
      'SMTP ->',
      t.options.host,
      t.options.port,
      t.options.secure,
      process.env.NODE_ENV,
    );
    */
    await t.verify(); // will throw with the same 451 if you’re out of credits
    const info = await t.sendMail(mailOption);
    /* console.log(
      'accepted:',
      info.accepted,
      'rejected:',
      info.rejected,
      info.response,
    );*/
  }

  async sendWelcome() {
    await this.send('welcome', 'Welcome to the Dahmani family');
  }

  async resetpassword() {
    await this.send('resetPsw', 'Reset Your Password wela 9wd');
  }
};
