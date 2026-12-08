using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using SisusArt.Api.Data;
using SisusArt.Api.Repositories;
using SisusArt.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

// Base de datos
builder.Services.AddSingleton<DbConnectionFactory>();
builder.Services.AddSingleton<DatabaseInitializer>();

// Repositories (unico lugar que habla con la base de datos)
builder.Services.AddScoped<ICursoRepository, CursoRepository>();
builder.Services.AddScoped<IUsuarioRepository, UsuarioRepository>();
builder.Services.AddScoped<IProgresoRepository, ProgresoRepository>();
builder.Services.AddScoped<IPalabraRepository, PalabraRepository>();

// Services (reglas de negocio)
builder.Services.AddScoped<CursoService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<ProgresoService>();
builder.Services.AddScoped<ArbolService>();
builder.Services.AddScoped<PerfilService>();

// JWT
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Falta Jwt:Key en appsettings.json");

// La clave de ejemplo de appsettings.json esta en GitHub: solo sirve para desarrollo.
// Fuera de Development hay que darla con una variable de entorno (Jwt__Key) o user-secrets.
if (!builder.Environment.IsDevelopment() && jwtKey.StartsWith("CAMBIA-"))
    throw new InvalidOperationException(
        "Jwt:Key sigue con el valor de ejemplo. Configura Jwt__Key como variable de entorno.");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false; // deja el claim "sub" con ese nombre
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"],
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });
builder.Services.AddAuthorization();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.AllowAnyOrigin()
        .AllowAnyHeader()
        .AllowAnyMethod();
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var dbInitializer = scope.ServiceProvider.GetRequiredService<DatabaseInitializer>();
    dbInitializer.Initialize();
}

app.UseCors("AllowFrontend");
// Sirve los archivos de wwwroot, por ejemplo /ilustraciones/acuarela-01.png
app.UseStaticFiles();
// Sin UseHttpsRedirection: la app movil llama por http en desarrollo.
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
