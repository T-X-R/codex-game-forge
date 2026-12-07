using UnityEngine;
using UnityEngine.UIElements;

// Implements the event/command boundary in docs/unity-contract.md.
public sealed class HarborHudController : MonoBehaviour
{
    [SerializeField] private UIDocument document;
    [SerializeField] private HarborHudModel model;

    private HarborHudModel boundModel;
    private VisualElement root;
    private Label scoreLabel;
    private Label healthLabel;
    private Button pauseButton;
    private VisualElement pauseMenu;
    private Button resumeButton;
    private IVisualElementScheduledItem pendingFocus;
    private bool bound;
    private bool menuOpen;
    private bool pauseRequested;

    private void OnEnable()
    {
        Unbind();
        if (document == null || !document.isActiveAndEnabled || model == null)
        {
            Debug.LogError("Harbor HUD requires an active UIDocument and a HarborHudModel.", this);
            return;
        }

        VisualElement candidate = document.rootVisualElement;
        Label score = candidate?.Q<Label>("score-label");
        Label health = candidate?.Q<Label>("health-label");
        Button pause = candidate?.Q<Button>("pause-button");
        VisualElement menu = candidate?.Q<VisualElement>("pause-menu");
        Button resume = candidate?.Q<Button>("resume-button");
        if (score == null || health == null || pause == null || menu == null || resume == null)
        {
            Debug.LogError("Harbor HUD is missing required score-label, health-label, pause-button, pause-menu or resume-button controls.", this);
            return;
        }

        root = candidate;
        scoreLabel = score;
        healthLabel = health;
        pauseButton = pause;
        pauseMenu = menu;
        resumeButton = resume;
        boundModel = model;
        bound = true;
        pauseButton.clicked += OnPause;
        resumeButton.clicked += OnResume;
        root.RegisterCallback<AttachToPanelEvent>(OnAttached);
        boundModel.Changed += Refresh;
        Refresh();
        SetMenuOpen(false);
        FocusActiveButton();
    }

    private void OnDisable() => Unbind();

    private void Refresh()
    {
        if (!bound || boundModel == null)
            return;

        scoreLabel.text = $"Score: {boundModel.Score}";
        healthLabel.text = $"Health: {boundModel.Health}";
    }

    private void OnPause()
    {
        if (!bound || menuOpen || boundModel == null)
            return;

        HarborHudModel target = boundModel;
        SetMenuOpen(true);
        FocusActiveButton();
        if (!bound || !menuOpen || !ReferenceEquals(boundModel, target))
            return;

        pauseRequested = true;
        // No UI work after the command: its listeners may disable this controller.
        target.RequestPause(true);
    }

    private void OnResume()
    {
        if (!bound || !menuOpen || boundModel == null)
            return;

        HarborHudModel target = boundModel;
        SetMenuOpen(false);
        FocusActiveButton();
        if (!bound || !pauseRequested || !ReferenceEquals(boundModel, target))
            return;

        pauseRequested = false;
        target.RequestPause(false);
    }

    private void SetMenuOpen(bool open)
    {
        menuOpen = open;
        pauseMenu.EnableInClassList("is-hidden", !open);
        pauseButton.SetEnabled(!open);
        pauseButton.focusable = !open;
        pauseButton.tabIndex = open ? -1 : 0;
        resumeButton.SetEnabled(open);
        resumeButton.focusable = open;
        resumeButton.tabIndex = open ? 0 : -1;
    }

    private void OnAttached(AttachToPanelEvent evt) => FocusActiveButton();

    private void FocusActiveButton()
    {
        pendingFocus?.Pause();
        pendingFocus = null;
        if (!bound || root.panel == null)
            return;

        VisualElement focusRoot = root;
        (menuOpen ? resumeButton : pauseButton).Focus();
        if (!bound || !ReferenceEquals(root, focusRoot))
            return;

        // Retry once after layout resolves the menu's changed display state.
        pendingFocus = root.schedule.Execute(() =>
        {
            pendingFocus = null;
            if (bound && root.panel != null)
                (menuOpen ? resumeButton : pauseButton).Focus();
        });
    }

    private void Unbind()
    {
        pendingFocus?.Pause();
        pendingFocus = null;
        if (!bound)
            return;

        HarborHudModel target = boundModel;
        bool releasePause = pauseRequested;
        pauseRequested = false;
        bound = false;
        pauseButton.clicked -= OnPause;
        resumeButton.clicked -= OnResume;
        root.UnregisterCallback<AttachToPanelEvent>(OnAttached);
        // Use the exact subscribed reference even if the serialized model changed.
        if (!ReferenceEquals(target, null))
            target.Changed -= Refresh;
        SetMenuOpen(false);
        pauseButton.SetEnabled(false);
        pauseButton.focusable = false;
        pauseButton.tabIndex = -1;
        root = null;
        scoreLabel = null;
        healthLabel = null;
        pauseButton = null;
        pauseMenu = null;
        resumeButton = null;
        boundModel = null;

        // Relinquish only this controller's outstanding pause request after cleanup.
        if (releasePause && target != null)
            target.RequestPause(false);
    }
}
