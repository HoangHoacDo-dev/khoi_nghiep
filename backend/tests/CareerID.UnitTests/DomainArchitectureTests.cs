using CareerID.Domain;

namespace CareerID.UnitTests;

public sealed class DomainArchitectureTests
{
    [Fact]
    public void Domain_assembly_does_not_depend_on_infrastructure_or_web_frameworks()
    {
        var references = typeof(DomainAssemblyMarker).Assembly.GetReferencedAssemblies();

        Assert.DoesNotContain(references, reference =>
            reference.Name is not null &&
            (reference.Name.StartsWith("Microsoft.EntityFrameworkCore", StringComparison.Ordinal) ||
             reference.Name.StartsWith("Microsoft.AspNetCore", StringComparison.Ordinal)));
    }
}
