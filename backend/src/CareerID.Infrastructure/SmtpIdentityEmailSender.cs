using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Configuration;

namespace CareerID.Infrastructure;

public sealed class SmtpIdentityEmailSender(IConfiguration configuration) : ICareerIdEmailSender
{
    public Task SendConfirmationLinkAsync(string email, string confirmationLink) =>
        SendAsync(
            email,
            "Xác nhận địa chỉ email CareerID",
            $"Mở liên kết sau để xác nhận địa chỉ email của bạn:\n\n{confirmationLink}");

    public Task SendPasswordResetLinkAsync(string email, string resetLink) =>
        SendAsync(
            email,
            "Đặt lại mật khẩu CareerID",
            $"Mở liên kết sau để đặt lại mật khẩu:\n\n{resetLink}");

    public Task SendPasswordResetCodeAsync(string email, string resetCode) =>
        SendAsync(
            email,
            "Mã đặt lại mật khẩu CareerID",
            $"Mã đặt lại mật khẩu của bạn là: {resetCode}");

    private async Task SendAsync(string email, string subject, string body)
    {
        var host = configuration["Email:Smtp:Host"];
        var from = configuration["Email:Smtp:From"];
        if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(from))
        {
            throw new InvalidOperationException("SMTP email delivery is not configured.");
        }

        var port = configuration.GetValue("Email:Smtp:Port", 1025);
        var enableSsl = configuration.GetValue("Email:Smtp:EnableSsl", false);
        var username = configuration["Email:Smtp:Username"];
        var password = configuration["Email:Smtp:Password"];
        if (string.IsNullOrWhiteSpace(username) != string.IsNullOrWhiteSpace(password))
        {
            throw new InvalidOperationException("Both SMTP username and password must be configured together.");
        }

        using var message = new MailMessage(from, email, subject, body);
        using var client = new SmtpClient(host, port)
        {
            EnableSsl = enableSsl,
            DeliveryMethod = SmtpDeliveryMethod.Network,
        };

        if (!string.IsNullOrWhiteSpace(username))
        {
            client.Credentials = new NetworkCredential(username, password);
        }

        await client.SendMailAsync(message, CancellationToken.None);
    }
}
