using System.Threading.Tasks;
using AuthSystem.Domain;

namespace AuthSystem.Application.Interfaces
{
    public interface IUserRepository
    {
        Task<User> GetByUsernameAsync(string username);
        Task<User> GetByEmailAsync(string email);
        Task AddAsync(User user);
    }

    public interface IAuthService
    {
        string GenerateToken(User user);
        bool VerifyPassword(string password, string hash);
        string HashPassword(string password);
    }
}
