namespace CareerID.Infrastructure;

public interface ICareerIdEmailSender
{
    Task SendConfirmationLinkAsync(string email, string confirmationLink);
    Task SendPasswordResetLinkAsync(string email, string resetLink);
    Task SendPasswordResetCodeAsync(string email, string resetCode);
}
