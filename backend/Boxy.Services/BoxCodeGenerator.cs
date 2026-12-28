using System.Security.Cryptography;
using Boxy.Data;

namespace Boxy.Services;

public static class BoxCodeGenerator
{
    // No 0/O or 1/I, so a handwritten code can't be misread
    private const string Alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    public static string Generate() => RandomNumberGenerator.GetString(Alphabet, Box.CodeLength);
}
