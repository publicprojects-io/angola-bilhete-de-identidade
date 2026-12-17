// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
using System.Linq;
using Xunit;

namespace PublicProjects.Tests;

public class AngolaBilheteDeIdentidadeReadmeTests
{
    /// <summary>README: 1. Validate what the user typed</summary>
    [Fact]
    public void Tutorial1()
    {
        var typed = "000000000LA000";
        if (AngolaBilheteDeIdentidade.Validate(typed) is null)
        {
            // Accept the value.
        }
        Assert.True(AngolaBilheteDeIdentidade.IsValid(typed));
    }

    /// <summary>README: 2. Tell the user what is wrong</summary>
    [Fact]
    public void Tutorial2()
    {
        static string Message(AngolaBilheteDeIdentidadeError error) => error switch
        {
                AngolaBilheteDeIdentidadeError.Characters => "This number contains characters that are not allowed.",
                AngolaBilheteDeIdentidadeError.Length => "This number has the wrong number of characters.",
                AngolaBilheteDeIdentidadeError.Checksum => "This number looks mistyped: its check digit does not match.",
                AngolaBilheteDeIdentidadeError.Date => "The date of birth in this number is not a real date.",
                AngolaBilheteDeIdentidadeError.Structure => "This number does not follow the issuing rules.",
            _ => "This number is not valid.",
        };

        var error = AngolaBilheteDeIdentidade.Validate("\u00a700000000LA000");
        Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
    }

    /// <summary>README: 3. Keep the validated value</summary>
    [Fact]
    public void Tutorial3()
    {
        static string Record(AngolaBilheteDeIdentidade id) => $"stored {id.Value.Length} characters";

        var id = AngolaBilheteDeIdentidade.Parse("000000000LA000");
        Assert.Equal("000000000LA000", id.Value);
        Assert.Equal("stored 14 characters", Record(id));
    }

    /// <summary>README: 4. Normalize before storing</summary>
    [Fact]
    public void Tutorial4()
    {
        Assert.Equal("000000000LA000", AngolaBilheteDeIdentidade.Compact("000000000LA000"));
    }

    /// <summary>README: 5. Check many values at once</summary>
    [Fact]
    public void Tutorial5()
    {
        string[] inputs = ["000000000LA000", "\u00a700000000LA000", ""];
        var accepted = inputs.Where(AngolaBilheteDeIdentidade.IsValid).ToArray();
        Assert.Equal(new[] { "000000000LA000" }, accepted);

        var problems = inputs.Select(AngolaBilheteDeIdentidade.Validate).Where(error => error is not null).ToArray();
        Assert.Equal(2, problems.Length);
    }

    /// <summary>README: 6. Catch an invalid value</summary>
    [Fact]
    public void Tutorial6()
    {
        var thrown = Assert.Throws<AngolaBilheteDeIdentidadeException>(() => AngolaBilheteDeIdentidade.Parse("\u00a700000000LA000"));
        Assert.Equal(AngolaBilheteDeIdentidadeError.Characters, thrown.Error);
        Assert.False(AngolaBilheteDeIdentidade.TryParse("\u00a700000000LA000", out _));
    }
}
