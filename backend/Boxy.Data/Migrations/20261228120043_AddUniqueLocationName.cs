using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Boxy.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddUniqueLocationName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Locations_UserId",
                table: "Locations");

            migrationBuilder.Sql(
                """
                UPDATE l SET Name = CONCAT(LEFT(l.Name, 87), ' (', l.Id, ')')
                FROM Locations AS l
                WHERE EXISTS (SELECT 1 FROM Locations AS o WHERE o.UserId = l.UserId AND o.Name = l.Name AND o.Id < l.Id)
                """);

            migrationBuilder.CreateIndex(
                name: "IX_Locations_UserId_Name",
                table: "Locations",
                columns: new[] { "UserId", "Name" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Locations_UserId_Name",
                table: "Locations");

            migrationBuilder.CreateIndex(
                name: "IX_Locations_UserId",
                table: "Locations",
                column: "UserId");
        }
    }
}
