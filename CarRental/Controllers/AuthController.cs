using CarRental.Data;
using CarRental.DTOs.Requests;
using CarRental.DTOs.Responses;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace CarRental.Controllers
{
    [ApiController]
    [Route("/api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<IdentityUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly AppDbContext _context;
        private readonly TokenService _tokenService;

        public AuthController(
            UserManager<IdentityUser> userManager,
            RoleManager<IdentityRole> roleManager,
            AppDbContext context,
            TokenService tokenService)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _context = context;
            _tokenService = tokenService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterRequestDTO request)
        {
            var userExists = await _userManager.FindByEmailAsync(request.Email);
            if (userExists != null) return BadRequest("User already exists!");

            var user = new IdentityUser
            {
                Email = request.Email,
                UserName = request.UserName
            };

            var result = await _userManager.CreateAsync(user, request.Password);
            if (!result.Succeeded) return BadRequest(result.Errors);

            return Ok("User created successfully");
        }

        [HttpPost("role")]
        public async Task<IActionResult> CreateRoles([FromQuery] string roleName)
        {
            if (!await _roleManager.RoleExistsAsync(roleName))
                await _roleManager.CreateAsync(new IdentityRole(roleName));

            return Ok("Role created");
        }

        [HttpPost("assign")]
        public async Task<IActionResult> AssignRoleToUser([FromQuery] string email, [FromQuery] string roleName)
        {
            var user = await _userManager.FindByEmailAsync(email);
            if (user == null) return BadRequest("No user found");

            if (!await _roleManager.RoleExistsAsync(roleName))
                return BadRequest("No role found");

            if (!await _userManager.IsInRoleAsync(user, roleName))
                await _userManager.AddToRoleAsync(user, roleName);

            return Ok("Role assigned");
        }


        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequestDTO request)
        {
            var managedUser = await _userManager.FindByEmailAsync(request.Email);
            if (managedUser == null) return BadRequest("No user found");

            var isPasswordValid = await _userManager.CheckPasswordAsync(managedUser, request.Password);
            if (!isPasswordValid) return BadRequest("Invalid password");

            var accessToken = await _tokenService.CreateToken(managedUser);

            // ✅ Merr rolet e user-it
            var roles = await _userManager.GetRolesAsync(managedUser);
            var role = roles.FirstOrDefault() ?? "User";

            return Ok(new LoginResponseDTO
            {
                Token = accessToken,
                UserName = managedUser.UserName,

                Email = managedUser.Email,
                Role = role
            });
        }

    }
}
