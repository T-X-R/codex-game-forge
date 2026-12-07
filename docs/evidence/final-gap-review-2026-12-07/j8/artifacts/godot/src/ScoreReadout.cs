#nullable enable
using Godot;
using System;
using System.Globalization;
using System.Threading.Tasks;

/// <summary>Displays the source score; implements docs/csharp-contract.md.</summary>
public partial class ScoreReadout : Label
{
    /// <summary>The score source, assigned before the first _Ready call.</summary>
    [Export]
    public ScoreCounter? Source { get; set; }

    /// <summary>Reveal delay in seconds, always clamped to 0..1; NaN becomes 0.</summary>
    [Export(PropertyHint.Range, "0,1,0.01")]
    public double DisplayDelaySeconds
    {
        get => _displayDelaySeconds;
        set => _displayDelaySeconds = double.IsNaN(value) ? 0.0 : Math.Clamp(value, 0.0, 1.0);
    }

    private double _displayDelaySeconds = 0.2;
    private ScoreCounter? _subscribedSource;
    private ScoreCounter.ScoreChangedEventHandler? _scoreChangedHandler;
    private ulong _revealGeneration;
    private bool _exited;

    public override void _Ready()
    {
        Text = "—";
        ScoreCounter? source = Source;
        if (source == null || !GodotObject.IsInstanceValid(source))
        {
            GD.PushError("ScoreReadout requires a valid ScoreCounter in Source before _Ready.");
            return;
        }

        _subscribedSource = source;
        _scoreChangedHandler = OnScoreChanged;
        source.ScoreChanged += _scoreChangedHandler;
        OnScoreChanged(source.Score);
    }

    public override void _ExitTree()
    {
        _exited = true;
        ++_revealGeneration;
        if (_subscribedSource != null && GodotObject.IsInstanceValid(_subscribedSource)
            && _scoreChangedHandler != null)
        {
            _subscribedSource.ScoreChanged -= _scoreChangedHandler;
        }

        _subscribedSource = null;
        _scoreChangedHandler = null;
    }

    /// <summary>
    /// Call and await on the Godot main thread. Returns false if superseded or exited.
    /// Example: bool revealed = await readout.RevealAsync();
    /// </summary>
    public async Task<bool> RevealAsync()
    {
        ulong generation = ++_revealGeneration;
        if (!GodotObject.IsInstanceValid(this) || _exited || !IsInsideTree() || IsQueuedForDeletion())
        {
            return false;
        }

        SceneTree tree = GetTree();
        Hide();
        SceneTreeTimer timer = tree.CreateTimer(DisplayDelaySeconds);
        // The tree owns the awaiter's target lifetime, so freeing this label does not
        // disconnect the wait before the continuation can check its validity.
        await tree.ToSignal(timer, SceneTreeTimer.SignalName.Timeout);

        if (!GodotObject.IsInstanceValid(this) || _exited || generation != _revealGeneration
            || !IsInsideTree() || IsQueuedForDeletion())
        {
            return false;
        }

        Show();
        return true;
    }

    private void OnScoreChanged(int score)
    {
        if (GodotObject.IsInstanceValid(this) && !_exited && IsInsideTree())
        {
            Text = score.ToString(CultureInfo.InvariantCulture);
        }
    }
}
