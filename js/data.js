/* ==========================================================================
   LUMINA: Echoes of Astalia — Structured Portfolio Data
   All architecture notes & source excerpts verified directly from Project_Astalia.
   ========================================================================== */

window.LUMINA_DATA = {
  heroChannels: [
    { id: 'reel', index: '01', label: 'TRAILER SHORT LOOP', type: 'video', src: 'media/Trailer-short-web.mp4', poster: 'media/shots/sofa-clean.jpg' },
    { id: 'apartment', index: '02', label: 'APARTMENT LIGHTING', type: 'image', src: 'media/shots/sofa-clean.jpg' },
    { id: 'district', index: '03', label: 'NIGHT DISTRICT', type: 'image', src: 'media/shots/night-street.jpg' },
    { id: 'desktop', index: '04', label: 'WIN32 WALLPAPER', type: 'image', src: 'media/shots/desktop-taskbar.jpg' }
  ],

  lightingPlates: [
    {
      id: 'golden',
      index: '01',
      time: '17:00',
      label: 'Golden Hour Interior',
      src: 'media/shots/golden-hour.jpg',
      alt: '17:00 golden hour interior lighting in Tata apartment',
      caption: 'Bakery warm indirect bounce paired with per-frame CharacterLightRig rim & face fill.'
    },
    {
      id: 'district',
      index: '02',
      time: '00:20',
      label: 'Night City District',
      src: 'media/shots/night-street.jpg',
      alt: '00:20 night city street with Konbinii area signage and streetlamps',
      caption: 'LightingPlus 4-vertex LTC rectangular area emitters on signage + softened attenuation streetlamps.'
    },
    {
      id: 'rain',
      index: '03',
      time: '00:49',
      label: 'Rainy Nocturnal Room',
      src: 'media/shots/rainy-night.jpg',
      alt: '00:49 rainy night apartment with warm floor lamp',
      caption: 'Cool rain-soaked exterior light mask balanced against custom falloff curves on interior floor lamps.'
    }
  ],

  footage: [
    {
      id: 'trailer',
      index: '01',
      title: 'Official English Trailer (Full PV)',
      subtitle: 'YouTube HD · Official Release',
      youtubeId: 'Av0l3V_rbjc',
      youtubeUrl: 'https://www.youtube.com/watch?v=Av0l3V_rbjc',
      src: 'media/Trailer-short-web.mp4',
      poster: 'media/shots/sofa-clean.jpg',
      description: 'Full official English PV showcasing LUMINA’s desktop wallpaper mode, 2D Live2D streaming room, apartment routines, and narrative premise.'
    },
    {
      id: 'companion',
      index: '02',
      title: 'Desktop Companion & Focus',
      subtitle: 'Wallpaper mode & Pomodoro',
      src: 'media/idle.mp4',
      poster: 'media/shots/desktop-focus.jpg',
      description: 'Tata stays seated beside you during Pomodoro work/rest sessions while LUMINA sits behind your real work windows.'
    },
    {
      id: 'streaming',
      index: '03',
      title: 'Lightweight 2D Live2D Stream',
      subtitle: 'Cubism SDK & Danmaku',
      src: 'media/streaming.mp4',
      poster: 'media/shots/live2d-stream.jpg',
      description: 'Switches cleanly from full 3D to a lightweight 2D streaming room so Tata remains active even while running demanding creative or engineering software.'
    },
    {
      id: 'atmosphere',
      index: '04',
      title: 'Day–Night Cycle & Atmosphere',
      subtitle: 'Solar phase · LightingCoordinator',
      src: 'media/time.mp4',
      poster: 'media/shots/golden-hour.jpg',
      description: 'Local clock and weather states smoothly drive solar-phase look interpolation, window light masks, and Bakery GI preset transitions.'
    }
  ],

  osLayers: [
    {
      id: 'explorer',
      num: 'L1',
      title: 'Windows Explorer Shell (SysListView32)',
      short: 'Progman / WorkerW host hierarchy',
      badge: 'OS SHELL',
      summary: 'Windows renders desktop icons inside a SysListView32 window parented under SHELLDLL_DefView on either Progman or a spawned WorkerW. To embed the 3D apartment cleanly as a live interactive wallpaper, the client locates that exact HWND without disturbing foreground work windows.',
      apis: ['EnumWindows', 'FindWindowEx("SHELLDLL_DefView")', 'FindWindowEx("SysListView32")', 'ShowWindow(SW_HIDE / SW_SHOW)'],
      safeguard: 'Crash-Resilient Self-Healing: Hiding SysListView32 persists in Explorer even if a process is killed. DesktopLayoutManager always runs an explicit restore pass on startup before entering wallpaper mode and on clean exit.'
    },
    {
      id: 'interop',
      num: 'L2',
      title: 'DesktopShellNative.cs (Win32 P/Invoke Bridge)',
      short: 'Icon extraction & ShellExecute launcher',
      badge: 'P/INVOKE',
      summary: 'Hiding native icons should never break desktop productivity. DesktopShellNative enumerates the user’s real Desktop files, folders, and shortcuts, extracts crisp Win32 system icons into GPU textures, and launches items via ShellExecute directly from the Unity HUD.',
      apis: ['SHGetFileInfo(SHGFI_ICON)', 'CreateDIBSection(32-bit BGRA)', 'DrawIconEx -> Texture2D', 'ShellExecuteW'],
      safeguard: 'Editor-Safe Guarding: All destructive Win32 calls are gated behind #if UNITY_STANDALONE_WIN && !UNITY_EDITOR so UI layouts remain safely previewable inside the Unity Editor.'
    },
    {
      id: 'host',
      num: 'L3',
      title: 'Unity 6 Wallpaper Host & Low-Power Mode',
      short: 'GameState.Gameplay_Focus + adaptive budgeting',
      badge: 'UNITY 6',
      summary: 'Entering Focus mode transitions GameFlowManager into Gameplay_Focus, collapsing full RPG chrome into draggable native desktop docks, Pomodoro tracking, and ambient music while throttling off-camera AI and rendering cadence.',
      apis: ['GameState.Gameplay_Focus', 'DesktopLayoutManager', 'PerformanceManager', 'Live2DStreamingRoom'],
      safeguard: 'Zero Taskbar Clutter: The wallpaper layer stays anchored beneath active applications; heavy workloads can drop instantly into the 2D Live2D streaming room.'
    },
    {
      id: 'ipc',
      num: 'L4',
      title: 'Dual-Process TCP JSON IPC → Floating DesktopPet',
      short: 'DesktopPetIpcServer ↔ DesktopPetIpcClient',
      badge: 'TCP IPC',
      summary: 'When players want a compact floating companion above active work windows during streams, an independent lightweight DesktopPet widget process connects back to the main game over TCP loopback using JsonUtility-compatible message packets.',
      apis: ['DesktopPetMessageType.Hello', 'State (audience / phase / anim)', 'Gift (gift rain + Addressables icon)', 'Onboard / Bye lifecycle'],
      safeguard: 'Clean Lifecycle Teardown: Exiting the main game or ending a focus session broadcasts a "bye" packet so the external pet process terminates cleanly with zero orphaned processes.'
    }
  ],

  aiStates: [
    {
      id: 'idle',
      label: 'Idle',
      tag: 'UTILITY-WEIGHTED DISPATCH',
      title: 'Autonomous routines without repetitive greedy loops',
      description: 'IdleBehaviorTree reads behavior definitions from data tables, instantiating FindSmartObjectBehavior, FreeRoamBehavior, or GenericIdleBehavior. Positive utility scores act as weighted sampling probabilities rather than deterministically picking a single max score.',
      steps: [
        'Instantiate behavior objects from data tables by BehaviorID convention',
        'Evaluate eligibility and positive utility score per candidate behavior',
        'Draw a weighted random selection across all positive-utility candidates',
        'Execute behavior, clear active IDs, apply 1.0–3.0s decision cooldown'
      ],
      note: 'Source: IdleBehaviorTree.cs — decoupled from scene geometry via SmartObjectService.'
    },
    {
      id: 'action',
      label: 'Action',
      tag: 'FOCUS & STREAM RUNNERS',
      title: 'Co-working Focus sessions & scheduled VTuber routines',
      description: 'Dedicated runners drive long-form activities: FocusActionRunner handles Pomodoro work/rest cycles at a shared desk without breaking the session lock, while ActionStateRunner drives scheduled streaming routines using SmartObjectService reservations.',
      steps: [
        'Query SmartObjectService by BehaviorID and reserve target anchor',
        'Navigate via NavMesh and align facing/position cleanly on arrival',
        'Transition Work / Rest phases in place inside a single Focus session',
        'Evaluate session rewards and guarantee object release on exit or cancel'
      ],
      note: 'Source: CharacterAIController.cs (FocusActionRunner & ActionStateRunner) + SmartObjectService.cs'
    },
    {
      id: 'interaction',
      label: 'Interaction',
      tag: 'DIRECT PLAYER RESPONSE',
      title: 'Interruptible response & ActionSequenceId re-triggering',
      description: 'Player interaction writes intent into CharacterBrainModel. Because consecutive dialogue lines can request the exact same animation clip, CharacterBrainModel increments an ActionSequenceId so CharacterPerformanceController reliably replays the state even when the state name matches.',
      steps: [
        'Suspend autonomous idle loop and release non-persistent reservations',
        'Write target gaze, expression key, and incremented ActionSequenceId',
        'Compare both ActiveBaseAnimationState and LastActionSequenceId',
        'Dispatch Animator trigger, expression curve, and uLipSync blend'
      ],
      note: 'Source: CharacterPerformanceController.cs'
    },
    {
      id: 'task',
      label: 'Task',
      tag: 'RESERVED EXTENSION',
      title: 'Explicit architecture boundary for future quest behavior',
      description: 'ECharacterState.Task is defined in the state contract as a dedicated boundary for future quest-driven behavior trees. In the current build its Tick branch is intentionally reserved (TODO) rather than conflating quest logic with Idle or Action.',
      steps: [
        'State contract defined in ECharacterState enum',
        'Isolated from autonomous Idle and Focus/Stream Action runners',
        'Tick branch reserved for upcoming quest blackboard integration',
        'Kept explicit so current scope vs. planned architecture stays transparent'
      ],
      note: 'Source: CharacterAIController.cs:523 — reserved extension point, not yet populated.'
    },
    {
      id: 'cutscene',
      label: 'Cutscene',
      tag: 'TIMELINE DIRECTOR OVERRIDE',
      title: 'Deterministic narrative takeover & recovery',
      description: 'Story sequences hand control to CutsceneFlowController and Unity Timeline via CutsceneRuntimeBinder. Condition predicates (FactCondition, ReachCondition, InteractCondition) gate progression while NavigationAnimationHandoff blends smoothly back into active play.',
      steps: [
        'Push GameState.Cutscene onto GameFlowManager state stack',
        'Bind rigs, subtitles, and signal tracks via CutsceneRuntimeBinder',
        'Evaluate Fact / Reach / Interact predicates at branch points',
        'Pop GameState stack and restore autonomous CharacterAI'
      ],
      note: 'Source: CutsceneManager.cs, CutsceneFlowController.cs & CutsceneToolkit'
    }
  ],

  budgets: {
    active: {
      summary: 'Full responsiveness during first-person apartment interaction, Omni-Vision scanning, and city exploration.',
      rows: [
        { name: 'Character AI Decision Cadence', value: '0.10 s (10 Hz)', pct: 86, detail: 'Continuous utility checks, SmartObject queries, and immediate player proximity reactions.' },
        { name: 'Character Performance & IK', value: '0.033 s (30 Hz+)', pct: 92, detail: 'Active LookAt rig clamping, uLipSync viseme blending, and HairSceneCollisionDriver.' },
        { name: 'Lighting & Environment', value: 'Per-Frame Rig + Throttled SH', pct: 80, detail: 'CharacterLightRig updates every LateUpdate; Profile/SH updates run on Profile.UpdateInterval.' },
        { name: 'Render Mode', value: 'Full 3D URP + LightingPlus', pct: 88, detail: 'LTC polygonal area lights, Bakery baked GI presets, window light masks, and post-processing.' }
      ]
    },
    wallpaper: {
      summary: 'Source-defined throttling in CharacterAIService & CharacterPerformanceController so LUMINA stays lightweight behind active work apps.',
      rows: [
        { name: 'Off-Camera Character AI Cadence', value: '1.00 s (1 Hz)', pct: 18, detail: '10× slower tick interval for off-camera characters unless inside an Action or Cutscene.' },
        { name: 'Character Performance & LipSync', value: '0.20 s · LipSync Off', pct: 24, detail: 'lowPowerMode skips UpdateLipSyncForULipSync() and smoothly fades LookAtWeight to 0.' },
        { name: 'Lighting & Environment', value: 'Budget-Gated / Suspended', pct: 28, detail: 'LightingCoordinator listens to OnLightingPerformanceChanged to honor suspended budgets.' },
        { name: 'Optional Fallback Mode', value: '2D Live2D / IPC Pet Widget', pct: 14, detail: 'One-click switch to the 2D Cubism streaming room or standalone TCP IPC floating pet.' }
      ]
    }
  },

  codeSlices: [
    {
      id: 'ltc',
      label: 'LightingPlusArea.hlsl',
      path: 'Tools/LightingPlus/LightingPlusArea.hlsl',
      lang: 'HLSL',
      annotation: 'Real-time polygonal area lighting in URP based on Heitz et al. (SIGGRAPH 2016) Linearly Transformed Cosines. Supports 4-vertex rect and 16-vertex disk emitters with horizon clipping, specular LTC LUT sampling, and clearcoat.',
      code: `// LTC fit: Real-Time Polygonal-Light Shading with Linearly Transformed Cosines
// Heitz, Dupuy, Hill, Neubelt (SIGGRAPH 2016)
float LightingPlusAreaIntegral(int index, float3 positionWS, float3x3 transform)
{
    int count = _LightingPlusAreaCenter[index].w > 1.5 && _LightingPlusAreaCenter[index].w < 2.5 ? 16 : 4;
    float3 clipped[18];
    int vertices = 0;
    float3 previous = mul(transform, LightingPlusAreaVertex(index, count - 1, count) - positionWS);

    // Clip the convex polygon to the receiver's (or LTC-transformed) horizon
    [loop] for (int i = 0; i < count; i++)
    {
        float3 current = mul(transform, LightingPlusAreaVertex(index, i, count) - positionWS);
        if ((previous.z > 0) != (current.z > 0))
        {
            float t = previous.z / (previous.z - current.z);
            clipped[vertices++] = lerp(previous, current, t);
        }
        if (current.z > 0) clipped[vertices++] = current;
        previous = current;
    }
    if (vertices < 3) return 0;

    float sum = 0;
    float3 a = SafeNormalize(clipped[vertices - 1]);
    [loop] for (int edge = 0; edge < vertices; edge++)
    {
        float3 b = SafeNormalize(clipped[edge]);
        sum += ComputeEdgeFactor(a, b).z;
        a = b;
    }
    return saturate(abs(sum) * INV_TWO_PI);
}`
    },
    {
      id: 'urp-bridge',
      label: 'UniversalLightingPlus.cs',
      path: 'Tools/LightingPlus/UniversalLightingPlus.cs',
      lang: 'C#',
      annotation: 'Decoupled GPU data bridge inside URP ForwardLights without referencing game assemblies. Packs up to 1,024 artist-authored attenuation curves into a 128×1024 RFloat texture and loads 64×64 RGBAFloat LTC tables on demand.',
      code: `public static void Register(Light light, Vector4 attenuation, Vector2 weights, float[] curve, Vector4 area = default)
{
    if (light == null) return;
    if (!Entries.TryGetValue(light.GetInstanceID(), out var entry))
    {
        if (FreeRows.Count == 0 && s_NextRow >= MaxRegisteredLights)
            throw new InvalidOperationException("Lighting Plus supports 1024 registered lights.");
        entry = new Entry { Row = FreeRows.Count > 0 ? FreeRows.Pop() : s_NextRow++ };
        Entries.Add(light.GetInstanceID(), entry);
    }
    entry.Attenuation = attenuation;
    entry.Weights = weights;
    entry.Area = area;

    if (area.x > 0 && s_LtcMatrix == null)
    {
        s_LtcMatrix    = LoadLtc("LtcMatrix");    // 64x64 RGBAFloat
        s_LtcAmplitude = LoadLtc("LtcAmplitude"); // 64x64 RGBAFloat
    }
    if (s_Curves == null)
    {
        s_Curves = new Texture2D(CurveSamples, MaxRegisteredLights, TextureFormat.RFloat, false, true)
        {
            name = "Lighting Plus attenuation curves",
            hideFlags = HideFlags.HideAndDontSave,
            wrapMode = TextureWrapMode.Clamp,
            filterMode = FilterMode.Bilinear
        };
    }
    for (int i = 0; i < CurveSamples; i++)
        CurvePixels[entry.Row * CurveSamples + i] =
            curve != null && i < curve.Length ? Mathf.Clamp(curve[i], 0f, 64f) : 1f;
    s_TextureDirty = true;
}`
    },
    {
      id: 'win32',
      label: 'DesktopShellNative.cs',
      path: 'Assets/Scripts/Systems/Desktop/Interop/DesktopShellNative.cs',
      lang: 'C# / Win32',
      annotation: 'In-process Win32/Shell interop locating Explorer’s SysListView32 icon container under Progman/WorkerW and extracting live Windows file icons via SHGetFileInfo + DrawIconEx into Unity Texture2D sprites.',
      code: `[DllImport("shell32.dll", CharSet = CharSet.Unicode)]
private static extern IntPtr SHGetFileInfo(
    string pszPath, uint dwFileAttributes, ref SHFILEINFO psfi, uint cbFileInfo, uint uFlags);

[DllImport("user32.dll")]
private static extern bool DrawIconEx(
    IntPtr hdc, int xLeft, int yTop, IntPtr hIcon,
    int cxWidth, int cyWidth, uint istepIfAniCur, IntPtr hbrFlickerFreeDraw, uint diFlags);

/// Locates Explorer's native desktop icon host:
/// Top-level window (WorkerW / Progman) -> SHELLDLL_DefView -> SysListView32
public static IntPtr FindDesktopListView()
{
    IntPtr listView = IntPtr.Zero;
#if UNITY_STANDALONE_WIN && !UNITY_EDITOR
    NativeWindowAPI.EnumWindows((topHwnd, _) =>
    {
        IntPtr defView = NativeWindowAPI.FindWindowEx(topHwnd, IntPtr.Zero, "SHELLDLL_DefView", null);
        if (defView != IntPtr.Zero)
        {
            listView = NativeWindowAPI.FindWindowEx(defView, IntPtr.Zero, "SysListView32", null);
            return false;
        }
        return true;
    }, IntPtr.Zero);
#endif
    return listView;
}`
    },
    {
      id: 'perf-ctrl',
      label: 'CharacterPerformanceController.cs',
      path: 'Assets/Scripts/Systems/CharacterPerformance/CharacterPerformanceController.cs',
      lang: 'C#',
      annotation: 'Pure C# presentation controller translating CharacterBrainModel intent into 3D avatar rendering. Separates low-power wallpaper gating from normal playback and uses ActionSequenceId so repeated dialogue clips never silently drop.',
      code: `public void Tick(float deltaTime, bool lowPowerMode)
{
    if (_avatarView == null || _logicModel == null || _model == null) return;

    UpdateBaseAnimation();
    UpdateLocomotionAndIK();

    if (!lowPowerMode)
    {
        UpdateLipSyncForULipSync();
    }
    else
    {
        _model.LookAtWeight = Mathf.MoveTowards(_model.LookAtWeight, 0f, deltaTime * LookAtWeightSpeed);
        _avatarView.SetLipSyncActive(false);
    }

    UpdateExpressions();
}

private void UpdateBaseAnimation()
{
    string stateName = GetCurrentAnimationStateName();
    bool sequenceChanged  = _logicModel.ActionSequenceId != _model.LastActionSequenceId;
    bool stateNameChanged = _model.ActiveBaseAnimationState != stateName;

    if (string.IsNullOrEmpty(stateName) || (!stateNameChanged && !sequenceChanged))
        return;
    ...
}`
    },
    {
      id: 'ipc-contract',
      label: 'EventBusContract & IPC',
      path: 'Assets/Scripts/Core/EventBus/EventBusContract.cs + DesktopPetIpcProtocol.cs',
      lang: 'C#',
      annotation: 'Strong payload type contracts across 100+ gameplay events paired with a JsonUtility-compatible TCP loopback IPC protocol synchronizing streaming state, gift rain, and teardown to the external floating pet process.',
      code: `// EventBusContract.cs — compile & runtime payload validation per EventID
private static readonly Dictionary<EventID, Type> _eventContracts = new()
{
    { EventID.OnApplicationFocusChanged, typeof(bool) },
    { EventID.OnDialogSessionResolved,   typeof(ValueTuple<int, bool>) },
    { EventID.OnBillSettlement,          typeof(BillSettlementData) },
    { EventID.OnWallpaperModeChanged,    typeof(bool) },
    { EventID.OnLanguageChanged,         typeof(GameLocale) },
};

// DesktopPetIpcProtocol.cs — Main Game (Server) <-> Floating Pet (Client) over TCP JSON
[Serializable]
public class DesktopPetMessage
{
    public string type;            // "hello" | "state" | "gift" | "onboard" | "bye"
    public bool   streamingActive;
    public int    audienceCount;
    public string phase;           // PhaseType name
    public string state;           // Idle / Speaking / Singing / Gaming
    public string giftName;
    public int    giftCount;
    public string giftIconPath;    // Addressables path
}`
    }
  ],

  tracks: [
    {
      id: 'city',
      title: 'City Center — Day',
      subtitle: 'District Exploration · Daylight Motif',
      src: 'media/music/city-center-day.mp3',
      cover: 'media/music/city-center-day.jpg'
    },
    {
      id: 'sunrise',
      title: 'Our First Sunrise (Trailer Version)',
      subtitle: 'Main Theme · LUMINA PV Cut',
      src: 'media/music/first-sunrise.mp3',
      cover: 'media/music/first-sunrise.jpg'
    },
    {
      id: 'luciarion',
      title: 'Luciarion, My Eternal Cradle',
      subtitle: 'Starborn Homeland · Narrative Theme',
      src: 'media/music/luciarion.mp3',
      cover: 'media/music/luciarion.jpg'
    },
    {
      id: 'optimum',
      title: 'Local Optimum',
      subtitle: 'Focus & Late-Night Workspace Ambience',
      src: 'media/music/local-optimum.mp3',
      cover: 'media/music/local-optimum.jpg'
    }
  ]
};
