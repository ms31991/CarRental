using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;



public class TokenService
{

    private readonly UserManager<IdentityUser> _userManager;
    private const int ExpirationMinutes = 30;
    public TokenService(UserManager<IdentityUser> userManager)
    {
        _userManager = userManager;
    }
    public async Task<string> CreateToken(IdentityUser user)
    {
        var expiration = DateTime.UtcNow.AddMinutes(ExpirationMinutes);
        var roles = await _userManager.GetRolesAsync(user);
        var token = CreateJwtToken(
            CreateClaims(user,roles),
            CreateSigningCredentials(),
            expiration
        );

        var tokenHandler = new JwtSecurityTokenHandler();
        return tokenHandler.WriteToken(token);
    }

    private JwtSecurityToken CreateJwtToken(
        List<Claim> claims,
        SigningCredentials credentials,
        DateTime expiration
    ) =>
        new JwtSecurityToken(
            issuer: "MyIssuer",
            audience: "MyAudience",
            expires: expiration,
            claims: claims,
            signingCredentials: credentials
        );

    private List<Claim> CreateClaims(IdentityUser user, IList<string> roles)
    {
        try
        {
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.Name, user.UserName),
                            new Claim(ClaimTypes.NameIdentifier, user.Id),  // ✅ SHTO KËTË - userId!

            };
            foreach (var role in roles)
            {
                claims.Add(new Claim(ClaimTypes.Role, role));
            }

            return claims;
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            throw;
        }
    }

    private SigningCredentials CreateSigningCredentials()
    {
        return new SigningCredentials(
            new SymmetricSecurityKey(
                System.Text.Encoding.UTF8.GetBytes("QWJjZGVmZ2hpa2pvc3BhcmL0b3VzdG9yY2VvbmZpZGVudGlhbA==")
            ),
            SecurityAlgorithms.HmacSha256
        );
    }
}