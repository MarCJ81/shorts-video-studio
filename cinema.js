/* ============================================================
   원탭 숏폼 스튜디오 · cinema.js  v1.0.0
   ------------------------------------------------------------
   Cinema Studio 프롬프트 빌더 + BYOK(내 API 키) 이미지 생성
   · 무료(기본): 카메라 바디 6 · 렌즈 11 · 초점거리 8~85mm ·
     조리개 f/1.4~f/11 · 조명 8 · 무드 6 을 고르면
     영문/한글 시네마틱 프롬프트를 즉시 만들고 원클릭 복사.
   · 무료 연동: 만든 프롬프트를 스토리보드 컷에 심으면
     기존 ‘AI 컷 이미지’가 그 프롬프트로 장면을 만든다.
   · Pro BYOK: 내 Muapi.ai · fal.ai · OpenAI 키를 이 브라우저
     localStorage에만 넣고 테스트 생성 → 컷에 바로 넣기.
     키는 서버로 보내지 않고, 선택한 제공자에게만 직접 요청한다.
   · 키가 없어도 프롬프트 빌더는 100% 동작한다.
   참고(MIT): Anil-matcha/Open-Generative-AI 의 Cinema Studio
   카메라 컨트롤 구조를 이 앱의 다크 글래스 UI에 맞게 새로 썼다.
   ============================================================ */
(function (root) {
  'use strict';

  var VERSION = '1.0.0';
  var STORE_KEY = 'shorts-video-studio.cinema.v1';
  var SUBJECT_MAX = 220;
  var PROMPT_MAX = 600;

  /* ══════════════════════════════════════════════════════════
     1. 카탈로그
     ══════════════════════════════════════════════════════════ */
  var CAMERAS = [
    { id: 'modular8k', name: 'Modular 8K Digital', ko: '모듈형 8K 디지털', en: 'modular 8K digital cinema camera',
      look: 'razor-sharp clarity, wide dynamic range', lookKo: '칼 같은 선명도, 넓은 계조' },
    { id: 'fullframe', name: 'Full-Frame Cine Digital', ko: '풀프레임 시네 디지털', en: 'full-frame digital cinema camera',
      look: 'soft full-frame falloff, natural skin tones', lookKo: '부드러운 풀프레임 표현, 자연스러운 피부톤' },
    { id: 'film70', name: 'Grand Format 70mm Film', ko: '대형 70mm 필름', en: 'grand format 70mm film camera',
      look: 'epic scale, fine film grain', lookKo: '웅장한 스케일, 고운 필름 그레인' },
    { id: 's35', name: 'Studio Digital S35', ko: '스튜디오 디지털 S35', en: 'Super 35 studio digital camera',
      look: 'classic cinema framing, controlled contrast', lookKo: '클래식한 시네마 구도, 안정된 콘트라스트' },
    { id: 'film16', name: 'Classic 16mm Film', ko: '클래식 16mm 필름', en: 'classic 16mm film camera',
      look: 'heavy organic grain, vintage tonality', lookKo: '거친 유기적 그레인, 빈티지 톤' },
    { id: 'largeformat', name: 'Premium Large Format', ko: '프리미엄 라지 포맷', en: 'premium large-format digital cinema camera',
      look: 'immersive depth, clean highlight rolloff', lookKo: '몰입감 있는 심도, 부드러운 하이라이트' }
  ];

  var LENSES = [
    { id: 'tilt', name: 'Creative Tilt', ko: '크리에이티브 틸트', en: 'creative tilt lens effect', look: 'tilted plane of focus', lookKo: '기울어진 초점면' },
    { id: 'compactAnamorphic', name: 'Compact Anamorphic', ko: '컴팩트 아나모픽', en: 'compact anamorphic lens', look: 'subtle horizontal flare', lookKo: '은은한 가로 플레어' },
    { id: 'macro', name: 'Extreme Macro', ko: '익스트림 마크로', en: 'extreme macro lens', look: 'extreme close-up detail', lookKo: '극접사 디테일' },
    { id: 'prime70s', name: '70s Cinema Prime', ko: '70년대 시네마 프라임', en: '1970s cinema prime lens', look: 'warm halation, soft contrast', lookKo: '따뜻한 할레이션, 부드러운 콘트라스트' },
    { id: 'anamorphic', name: 'Classic Anamorphic', ko: '클래식 아나모픽', en: 'classic anamorphic lens', look: 'oval bokeh, blue streak flares', lookKo: '타원 보케, 푸른 플레어' },
    { id: 'modernPrime', name: 'Premium Modern Prime', ko: '프리미엄 모던 프라임', en: 'premium modern prime lens', look: 'clean micro-contrast', lookKo: '깨끗한 마이크로 콘트라스트' },
    { id: 'warmPrime', name: 'Warm Cinema Prime', ko: '웜톤 시네마 프라임', en: 'warm-toned cinema prime lens', look: 'amber skin tones', lookKo: '앰버빛 피부톤' },
    { id: 'swirl', name: 'Swirl Bokeh Portrait', ko: '스월 보케 인물', en: 'swirl bokeh portrait lens', look: 'swirling background bokeh', lookKo: '소용돌이치는 배경 보케' },
    { id: 'vintagePrime', name: 'Vintage Prime', ko: '빈티지 프라임', en: 'vintage prime lens', look: 'lower contrast, gentle glow', lookKo: '낮은 콘트라스트, 은은한 광택' },
    { id: 'halation', name: 'Halation Diffusion', ko: '할레이션 디퓨전', en: 'halation diffusion filter', look: 'blooming highlights', lookKo: '번지는 하이라이트' },
    { id: 'clinical', name: 'Clinical Sharp Prime', ko: '임상급 샤프 프라임', en: 'ultra-sharp clinical prime lens', look: 'tack-sharp edges', lookKo: '극도의 선예도' }
  ];

  var FOCALS = [
    { mm: 8, en: 'ultra-wide perspective', ko: '초광각 · 원근 과장' },
    { mm: 14, en: 'wide-angle perspective', ko: '광각 · 넓은 배경' },
    { mm: 18, en: 'wide-angle natural perspective', ko: '광각 · 자연스러운 배경' },
    { mm: 24, en: 'dynamic wide-angle perspective', ko: '다이내믹한 광각' },
    { mm: 28, en: 'semi-wide perspective', ko: '준광각 · 인물과 배경의 균형' },
    { mm: 35, en: 'natural cinematic perspective', ko: '자연스러운 시네마 화각' },
    { mm: 50, en: 'standard portrait perspective', ko: '표준 화각 · 인물 중심' },
    { mm: 85, en: 'classic portrait perspective', ko: '인물 압축 · 얕은 배경' }
  ];

  var APERTURES = [
    { id: 'f/1.4', en: 'shallow depth of field, creamy bokeh', ko: '아주 얕은 심도 · 크리미한 보케', dof: 1, label: '배경 완전 분리', labelEn: 'full separation' },
    { id: 'f/2', en: 'very shallow depth of field, soft bokeh', ko: '얕은 심도 · 부드러운 보케', dof: 2, label: '배경 흐림', labelEn: 'soft background' },
    { id: 'f/2.8', en: 'shallow depth of field', ko: '얕은 심도', dof: 2, label: '인물 강조', labelEn: 'subject pop' },
    { id: 'f/4', en: 'balanced depth of field', ko: '균형 잡힌 심도', dof: 3, label: '균형', labelEn: 'balanced' },
    { id: 'f/5.6', en: 'moderate depth of field', ko: '중간 심도', dof: 4, label: '배경 살짝', labelEn: 'some background' },
    { id: 'f/8', en: 'deep focus', ko: '깊은 심도', dof: 5, label: '배경 또렷', labelEn: 'crisp background' },
    { id: 'f/11', en: 'deep focus clarity, sharp foreground to background', ko: '전경부터 배경까지 선명', dof: 5, label: '풍경', labelEn: 'landscape' }
  ];

  var LIGHTS = [
    { id: 'golden', enName: 'Golden hour', ko: '골든아워 역광', en: 'golden hour backlight, warm rim light' },
    { id: 'bluehour', enName: 'Blue hour', ko: '블루아워 저녁빛', en: 'blue hour dusk, cool ambient light with warm practicals' },
    { id: 'softbox', enName: 'Softbox', ko: '대형 소프트박스', en: 'large softbox key light, gentle falloff' },
    { id: 'chiaroscuro', enName: 'Chiaroscuro', ko: '로우키 키아로스쿠로', en: 'low-key chiaroscuro lighting, single hard key, deep shadows' },
    { id: 'neon', enName: 'Neon night', ko: '네온 밤거리', en: 'neon night glow, magenta and cyan rim light, wet reflections' },
    { id: 'practical', enName: 'Practical light', ko: '전구·촛불 실내광', en: 'warm practical lamps and candlelight' },
    { id: 'overcast', enName: 'Overcast', ko: '흐린 확산광', en: 'overcast diffused daylight, even soft shadows' },
    { id: 'volumetric', enName: 'Volumetric haze', ko: '볼류메트릭 빛줄기', en: 'volumetric light beams through haze, atmospheric depth' }
  ];

  var MOODS = [
    { id: 'epic', enName: 'Epic', ko: '웅장한 서사', en: 'epic and dramatic' },
    { id: 'serene', enName: 'Serene', ko: '고요하고 평온한', en: 'serene and peaceful' },
    { id: 'tense', enName: 'Tense', ko: '긴장감 있는', en: 'tense and unsettling' },
    { id: 'cozy', enName: 'Cozy', ko: '포근한', en: 'warm and cozy' },
    { id: 'dreamy', enName: 'Dreamy', ko: '몽환적인', en: 'dreamy and ethereal' },
    { id: 'doc', enName: 'Documentary', ko: '다큐멘터리 리얼리즘', en: 'gritty documentary realism' }
  ];

  var RATIOS = [
    { id: '9:16', ar: '9 / 16', w: 9, h: 16, ko: '쇼츠 세로', en: 'Shorts vertical' },
    { id: '16:9', ar: '16 / 9', w: 16, h: 9, ko: '유튜브 가로', en: 'YouTube wide' },
    { id: '4:5', ar: '4 / 5', w: 4, h: 5, ko: '피드 4:5', en: 'Feed 4:5' },
    { id: '1:1', ar: '1 / 1', w: 1, h: 1, ko: '정사각', en: 'Square' },
    { id: '21:9', ar: '21 / 9', w: 21, h: 9, ko: '시네마 21:9', en: 'Cinema 21:9' }
  ];

  var DEFAULTS = {
    camera: 'film70', lens: 'anamorphic', focal: 35, aperture: 'f/2',
    light: 'golden', mood: 'epic', ratio: '9:16', subject: ''
  };

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }
  function focalBy(mm) {
    for (var i = 0; i < FOCALS.length; i++) if (FOCALS[i].mm === Number(mm)) return FOCALS[i];
    return FOCALS[5];
  }
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
  /** 목록에 있는 id면 그 항목, 없으면 기본값 항목. */
  function resolve(list, id, fallbackId) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    for (var j = 0; j < list.length; j++) if (list[j].id === fallbackId) return list[j];
    return list[0];
  }

  /* ══════════════════════════════════════════════════════════
     2. 프롬프트 빌더
     ══════════════════════════════════════════════════════════ */
  function normalize(sel) {
    var s = sel || {};
    var out = {
      camera: resolve(CAMERAS, s.camera, DEFAULTS.camera).id,
      lens: resolve(LENSES, s.lens, DEFAULTS.lens).id,
      focal: focalBy(s.focal || DEFAULTS.focal).mm,
      aperture: resolve(APERTURES, s.aperture, DEFAULTS.aperture).id,
      light: resolve(LIGHTS, s.light, DEFAULTS.light).id,
      mood: resolve(MOODS, s.mood, DEFAULTS.mood).id,
      ratio: resolve(RATIOS, s.ratio, DEFAULTS.ratio).id,
      subject: String(s.subject === undefined || s.subject === null ? '' : s.subject).replace(/\s+/g, ' ').trim().slice(0, SUBJECT_MAX)
    };
    return out;
  }

  /**
   * 선택값 → 시네마틱 프롬프트.
   * @returns {{en:string, ko:string, parts:object, state:object}}
   */
  function buildPrompt(sel) {
    var st = normalize(sel);
    var cam = byId(CAMERAS, st.camera);
    var lens = byId(LENSES, st.lens);
    var foc = focalBy(st.focal);
    var ap = byId(APERTURES, st.aperture);
    var light = byId(LIGHTS, st.light);
    var mood = byId(MOODS, st.mood);

    var subjectEn = st.subject || 'the main subject of the scene';
    var subjectKo = st.subject || '장면의 주인공';

    var en = [
      subjectEn,
      'shot on a ' + cam.en,
      'using a ' + lens.en + ' at ' + st.focal + 'mm (' + foc.en + ')',
      'aperture ' + st.aperture + ', ' + ap.en,
      lens.look,
      light.en,
      mood.en + ' atmosphere',
      cam.look,
      'cinematic color science, high dynamic range',
      'no text, no letters, no watermark',
      'ultra-detailed, 8K'
    ].filter(Boolean).join(', ') + '.';

    var ko = [
      subjectKo + '.',
      cam.ko + ' 카메라에 ' + lens.ko + ' ' + st.focal + 'mm(' + foc.ko + ')로 촬영,',
      '조리개 ' + st.aperture + '(' + ap.ko + '),',
      light.ko + ',',
      mood.ko + ' 분위기,',
      lens.lookKo + ', ' + cam.lookKo + ',',
      '시네마틱 색보정과 하이다이내믹레인지, 글자·로고·워터마크 없음, 초고해상도 8K.'
    ].join(' ').replace(/\s+/g, ' ').trim();

    return {
      en: en.slice(0, PROMPT_MAX),
      ko: ko.slice(0, PROMPT_MAX),
      state: st,
      parts: {
        camera: cam, lens: lens, focal: foc, aperture: ap, light: light, mood: mood
      }
    };
  }

  /** UI 요약 칩 (샷 정보) */
  function summary(sel) {
    var st = normalize(sel);
    var ap = byId(APERTURES, st.aperture);
    return [
      { k: 'Camera', v: byId(CAMERAS, st.camera).name },
      { k: 'Lens', v: byId(LENSES, st.lens).name },
      { k: 'Focal', v: st.focal + 'mm' },
      { k: 'Aperture', v: st.aperture + ' · ' + (isEn() ? ap.labelEn : ap.label) },
      { k: 'Light', v: labelOf(byId(LIGHTS, st.light)) },
      { k: 'Mood', v: labelOf(byId(MOODS, st.mood)) }
    ];
  }

  function randomShot() {
    var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
    return {
      camera: pick(CAMERAS).id,
      lens: pick(LENSES).id,
      focal: pick(FOCALS).mm,
      aperture: pick(APERTURES).id,
      light: pick(LIGHTS).id,
      mood: pick(MOODS).id
    };
  }

  /* ══════════════════════════════════════════════════════════
     3. BYOK 제공자
     ══════════════════════════════════════════════════════════ */
  var PROVIDERS = [
    {
      id: 'muapi', name: 'Muapi.ai', tag: '저장소 기본',
      keyHint: 'muapi API 키', docs: 'muapi.ai', docsUrl: 'https://muapi.ai',
      model: 'flux-2-dev',
      note: 'Muapi는 브라우저 직접 호출(CORS)을 막는 경우가 있습니다. 막히면 fal.ai를 쓰세요.'
    },
    {
      id: 'fal', name: 'fal.ai', tag: '브라우저 호출 검증',
      keyHint: 'fal 키 (key_id:key_secret)', docs: 'fal.ai/dashboard/keys', docsUrl: 'https://fal.ai/dashboard/keys',
      model: 'fal-ai/flux/schnell',
      note: 'fal.run을 브라우저에서 직접 부릅니다. 키는 fal에만 전송됩니다.'
    },
    {
      id: 'openai', name: 'OpenAI', tag: 'gpt-image-1',
      keyHint: 'sk-…', docs: 'platform.openai.com', docsUrl: 'https://platform.openai.com/api-keys',
      model: 'gpt-image-1',
      note: '브라우저에서 직접 호출합니다. 조직 인증이 안 된 키는 이미지 모델이 거절할 수 있습니다.'
    }
  ];

  var FAL_SIZE = {
    '16:9': 'landscape_16_9', '21:9': 'landscape_16_9',
    '9:16': 'portrait_16_9', '4:5': 'portrait_4_3', '1:1': 'square_hd'
  };
  var OPENAI_SIZE = {
    '16:9': '1536x1024', '21:9': '1536x1024',
    '9:16': '1024x1536', '4:5': '1024x1536', '1:1': '1024x1024'
  };

  function defaultStore() {
    return { provider: 'fal', ratio: '9:16', sel: { camera: DEFAULTS.camera, lens: DEFAULTS.lens, focal: DEFAULTS.focal, aperture: DEFAULTS.aperture, light: DEFAULTS.light, mood: DEFAULTS.mood }, entries: {} };
  }

  function loadStore() {
    var base = defaultStore();
    try {
      var raw = root.localStorage ? root.localStorage.getItem(STORE_KEY) : null;
      if (!raw) return base;
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return base;
      if (byId(PROVIDERS, data.provider).id === data.provider) base.provider = data.provider;
      if (data.ratio) base.ratio = byId(RATIOS, data.ratio).id;
      if (data.sel) base.sel = normalize(data.sel);
      Object.keys(data.entries || {}).forEach(function (id) {
        var e = data.entries[id];
        if (!e || typeof e !== 'object') return;
        base.entries[id] = {
          key: typeof e.key === 'string' ? e.key.slice(0, 200) : '',
          model: typeof e.model === 'string' ? e.model.slice(0, 120) : ''
        };
      });
      return base;
    } catch (e) { return base; }
  }

  function saveStore(data) {
    try {
      if (!root.localStorage) return false;
      root.localStorage.setItem(STORE_KEY, JSON.stringify(data));
      return true;
    } catch (e) { return false; }
  }

  function clearKeys() {
    var data = loadStore();
    data.entries = {};
    saveStore(data);
    return data;
  }

  function maskKey(key) {
    var k = String(key || '');
    if (!k) return '';
    if (k.length <= 8) return '••••••••';
    return k.slice(0, 3) + '••••••••' + k.slice(-2);
  }

  function providerEntry(data, id) {
    var p = byId(PROVIDERS, id);
    var e = (data.entries || {})[p.id] || { key: '', model: '' };
    return { provider: p, key: e.key || '', model: e.model || p.model };
  }

  function safeModel(m) {
    return String(m || '').replace(/^https?:\/\/(fal\.run|api\.muapi\.ai)\//, '').replace(/[^A-Za-z0-9._\-\/]/g, '');
  }

  function friendlyError(status, detail) {
    var tail = detail ? ' ' + String(detail).slice(0, 120) : '';
    if (status === 401 || status === 403) return '키가 올바르지 않거나 이 모델에 대한 권한이 없습니다.' + tail;
    if (status === 402) return '크레딧이 부족합니다. 제공자 콘솔에서 충전하세요.' + tail;
    if (status === 404) return '모델 이름을 찾지 못했습니다. 모델 칸을 확인하세요.' + tail;
    if (status === 422) return '이 모델이 받지 않는 옵션입니다. 모델 칸을 바꿔 보세요.' + tail;
    if (status === 429) return '한도를 초과했습니다. 잠시 뒤 다시 시도하세요.' + tail;
    if (status >= 500) return '제공자 서버 오류입니다(' + status + '). 잠시 뒤 다시 시도하세요.' + tail;
    return '요청이 거절되었습니다(' + status + ').' + tail;
  }

  function request(url, init, timeoutMs) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs || 120000) : null;
    init.signal = controller ? controller.signal : undefined;
    return fetch(url, init).then(function (res) {
      return res.text().then(function (text) {
        if (timer) clearTimeout(timer);
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        if (!res.ok) {
          var msg = '', err = new Error(friendlyError(res.status, msg));
          if (data) msg = (data.detail && (data.detail.message || data.detail)) || (data.error && (data.error.message || data.error)) || data.message || '';
          msg = typeof msg === 'string' ? msg : JSON.stringify(msg);
          err = new Error(friendlyError(res.status, msg));
          err.status = res.status;
          throw err;
        }
        return data;
      });
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      if (err && err.status) throw err;
      if (err && err.name === 'AbortError') throw new Error('응답이 시간 안에 오지 않았습니다. 모델과 네트워크를 확인하세요.');
      throw new Error('요청을 보내지 못했습니다. 브라우저 직접 호출이 차단(CORS)되었거나 주소가 틀렸을 수 있습니다. (' + ((err && err.message) || '') + ')');
    });
  }

  function pickImage(data) {
    if (!data) return '';
    if (typeof data === 'string') return /^https?:|^data:image/.test(data) ? data : '';
    if (data.b64_json) return 'data:image/png;base64,' + data.b64_json;
    if (typeof data.url === 'string' && data.url) return data.url;
    if (typeof data.image_url === 'string' && data.image_url) return data.image_url;
    if (data.image && typeof data.image.url === 'string') return data.image.url;
    if (data.output && typeof data.output === 'object') {
      var inner = pickImage(data.output);
      if (inner) return inner;
    }
    var lists = [data.outputs, data.images, data.data];
    for (var i = 0; i < lists.length; i++) {
      var arr = lists[i];
      if (Array.isArray(arr) && arr.length) {
        var one = arr[0];
        if (typeof one === 'string' && /^https?:|^data:image/.test(one)) return one;
        if (one && one.url) return one.url;
        if (one && one.b64_json) return 'data:image/png;base64,' + one.b64_json;
      }
    }
    return '';
  }

  function genMuapi(cfg) {
    var model = safeModel(cfg.model) || 'flux-2-dev';
    var url = 'https://api.muapi.ai/api/v1/' + model.replace(/^\/+/, '');
    return request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': cfg.key },
      body: JSON.stringify({ prompt: cfg.prompt, aspect_ratio: cfg.ratio })
    }).then(function (data) {
      var direct = pickImage(data);
      if (direct) return { url: direct, model: model };
      var id = data && (data.request_id || data.id);
      if (!id) throw new Error('Muapi 응답에 요청 번호나 이미지가 없습니다. 모델 이름을 확인하세요.');
      return pollMuapi(id, cfg.key, model, 0);
    });
  }

  function pollMuapi(id, key, model, attempt) {
    if (attempt > 45) return Promise.reject(new Error('이미지가 90초 안에 오지 않았습니다. Muapi 콘솔에서 상태를 확인하세요.'));
    return new Promise(function (resolve) { setTimeout(resolve, attempt === 0 ? 1200 : 2000); }).then(function () {
      return request('https://api.muapi.ai/api/v1/predictions/' + encodeURIComponent(id) + '/result', {
        headers: { 'x-api-key': key }
      }).then(function (data) {
        var status = String((data && data.status) || '').toLowerCase();
        var img = pickImage(data);
        if (img) return { url: img, model: model };
        if (/fail|error|cancel/.test(status)) throw new Error('Muapi 생성이 실패했습니다(' + status + ').');
        return pollMuapi(id, key, model, attempt + 1);
      }).catch(function (err) {
        if (err && err.status === 404) return pollMuapi(id, key, model, attempt + 1);
        throw err;
      });
    });
  }

  function genFal(cfg) {
    var model = safeModel(cfg.model) || 'fal-ai/flux/schnell';
    var body = { prompt: cfg.prompt, num_images: 1 };
    if (/^fal-ai\/flux/i.test(model) || /recraft/i.test(model)) {
      body.image_size = FAL_SIZE[cfg.ratio] || 'landscape_16_9';
    } else if (/sdxl|stable-diffusion/i.test(model)) {
      body.image_size = FAL_SIZE[cfg.ratio] || 'landscape_16_9';
    } else {
      body.aspect_ratio = cfg.ratio;
    }
    return request('https://fal.run/' + model.replace(/^\/+/, ''), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Key ' + cfg.key },
      body: JSON.stringify(body)
    }, 180000).then(function (data) {
      var img = pickImage(data);
      if (!img && data && data.request_id) {
        throw new Error('fal 응답에 이미지가 없습니다. 잠시 뒤 다시 시도하세요.');
      }
      if (!img) throw new Error('fal 응답에 이미지가 없습니다. 모델 이름을 확인하세요.');
      return { url: img, model: model };
    });
  }

  function genOpenAI(cfg) {
    var model = safeModel(cfg.model) || 'gpt-image-1';
    var size = OPENAI_SIZE[cfg.ratio] || '1024x1536';
    if (/dall-e-3/i.test(model)) {
      size = cfg.ratio === '9:16' || cfg.ratio === '4:5' ? '1024x1792' : (cfg.ratio === '1:1' ? '1024x1024' : '1792x1024');
    }
    return request('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
      body: JSON.stringify({ model: model, prompt: cfg.prompt, n: 1, size: size })
    }, 180000).then(function (data) {
      var img = pickImage(data);
      if (!img) throw new Error('OpenAI 응답에 이미지가 없습니다.');
      return { url: img, model: model };
    });
  }

  /** 키가 있으면 실제 생성. 없으면 거절. */
  function generate(opts) {
    var o = opts || {};
    var id = byId(PROVIDERS, o.provider).id;
    var title = o.prompt || '';
    if (!title.trim()) return Promise.reject(new Error('프롬프트가 비었습니다. 장면 설명을 먼저 쓰세요.'));
    if (!o.key) return Promise.reject(new Error('키를 넣으면 이 브라우저에서 바로 생성합니다. 지금은 프롬프트로 무료 사용할 수 있습니다.'));
    var ratio = byId(RATIOS, o.ratio).id;
    var cfg = { key: String(o.key).trim(), model: o.model || '', prompt: title, ratio: ratio };
    var job = id === 'muapi' ? genMuapi(cfg) : id === 'fal' ? genFal(cfg) : genOpenAI(cfg);
    return job.then(function (res) {
      res.provider = id;
      res.ratio = ratio;
      return res;
    });
  }

  /* ══════════════════════════════════════════════════════════
     4. 유틸
     ══════════════════════════════════════════════════════════ */
  function lang() {
    try { if (root.OneTapI18n && root.OneTapI18n.lang) return root.OneTapI18n.lang; } catch (e) { /* noop */ }
    return 'ko';
  }
  function isEn() { return lang() === 'en'; }
  function labelOf(item) { return isEn() ? (item.enName || item.name || item.ko) : item.ko; }

  function copyText(text) {
    if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
      return root.navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (e) { reject(e); }
    });
  }

  /** 생성된 이미지 주소 → 컷에 넣을 수 있는 data URL (1080×1920 이내 JPEG) */
  function toDataUrl(url) {
    if (typeof url === 'string' && url.slice(0, 11) === 'data:image/') return Promise.resolve(shrink(url));
    return fetch(url, { mode: 'cors' }).then(function (res) {
      if (!res.ok) throw new Error('이미지를 내려받지 못했습니다(' + res.status + ').');
      return res.blob();
    }).then(function (blob) {
      return new Promise(function (resolve, reject) {
        var fr = new FileReader();
        fr.onload = function () { resolve(String(fr.result)); };
        fr.onerror = function () { reject(new Error('이미지를 읽지 못했습니다.')); };
        fr.readAsDataURL(blob);
      });
    }).then(shrink);
  }

  function shrink(dataUrl) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        try {
          var maxW = 1080, maxH = 1920;
          var scale = Math.min(1, maxW / img.width, maxH / img.height);
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        } catch (e) { resolve(dataUrl); }
      };
      img.onerror = function () { resolve(dataUrl); };
      img.src = dataUrl;
    });
  }

  function toast(msg, tone) {
    try {
      if (root.ShortsApp && root.ShortsApp.toast) root.ShortsApp.toast(msg, tone);
    } catch (e) { /* noop */ }
  }

  function cuts() {
    try {
      if (root.ShortsApp && root.ShortsApp.cuts) return root.ShortsApp.cuts() || [];
    } catch (e) { /* noop */ }
    return [];
  }

  function setCutPrompt(index, prompt) {
    try {
      if (root.ShortsApp && root.ShortsApp.setCinemaPrompt) return root.ShortsApp.setCinemaPrompt(index, prompt);
    } catch (e) { /* noop */ }
    return false;
  }

  function setCutImage(index, dataUrl) {
    try {
      if (root.ShortsApp && root.ShortsApp.setCutImage) return root.ShortsApp.setCutImage(index, dataUrl);
    } catch (e) { /* noop */ }
    return false;
  }

  /* ══════════════════════════════════════════════════════════
     5. 화면
     ══════════════════════════════════════════════════════════ */
  var ui = {
    mounted: false,
    sel: null,
    data: null,
    result: null,
    busy: false,
    reveal: false
  };

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function chip(label, sub, active, attrs) {
    return '<button type="button" class="cin-chip' + (active ? ' is-on' : '') + '" aria-pressed="' + (active ? 'true' : 'false') + '" ' + attrs + '>' +
      '<b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</button>';
  }

  function renderCatalog() {
    var en = isEn();
    var s = ui.sel;

    var camHost = $('#cin-cameras');
    if (camHost) {
      camHost.innerHTML = CAMERAS.map(function (c) {
        return chip(c.name, en ? '' : c.ko, s.camera === c.id, 'data-cin-camera="' + c.id + '"');
      }).join('');
    }

    var lensHost = $('#cin-lenses');
    if (lensHost) {
      lensHost.innerHTML = LENSES.map(function (l) {
        return chip(l.name, en ? '' : l.ko, s.lens === l.id, 'data-cin-lens="' + l.id + '"');
      }).join('');
    }

    var apHost = $('#cin-apertures');
    if (apHost) {
      apHost.innerHTML = APERTURES.map(function (a) {
        return '<button type="button" class="cin-ap' + (s.aperture === a.id ? ' is-on' : '') + '" aria-pressed="' + (s.aperture === a.id ? 'true' : 'false') + '" data-cin-ap="' + a.id + '">' +
          '<b>' + a.id + '</b><small>' + (en ? '' : a.label) + '</small></button>';
      }).join('');
    }

    var focalHost = $('#cin-focals');
    if (focalHost) {
      focalHost.innerHTML = FOCALS.map(function (f) {
        return '<button type="button" class="cin-mm' + (s.focal === f.mm ? ' is-on' : '') + '" aria-pressed="' + (s.focal === f.mm ? 'true' : 'false') + '" data-cin-focal="' + f.mm + '">' + f.mm + '<span>mm</span></button>';
      }).join('');
    }

    var lightHost = $('#cin-lights');
    if (lightHost) {
      lightHost.innerHTML = LIGHTS.map(function (l) {
        return chip(l.ko, '', s.light === l.id, 'data-cin-light="' + l.id + '"');
      }).join('');
    }

    var moodHost = $('#cin-moods');
    if (moodHost) {
      moodHost.innerHTML = MOODS.map(function (m) {
        return chip(m.ko, '', s.mood === m.id, 'data-cin-mood="' + m.id + '"');
      }).join('');
    }

    var ratioHost = $('#cin-ratios');
    if (ratioHost) {
      ratioHost.innerHTML = RATIOS.map(function (r) {
        return '<button type="button" class="cin-ratio' + (ui.data.ratio === r.id ? ' is-on' : '') + '" aria-pressed="' + (ui.data.ratio === r.id ? 'true' : 'false') + '" data-cin-ratio="' + r.id + '"><b>' + r.id + '</b><small>' + esc(en ? r.en : r.ko) + '</small></button>';
      }).join('');
    }
  }

  function renderPreview() {
    var p = buildPrompt(ui.sel);
    var en = isEn();
    var summaryHost = $('#cin-summary');
    if (summaryHost) {
      summaryHost.innerHTML = summary(ui.sel).map(function (row) {
        return '<div class="cin-srow"><span>' + esc(row.k) + '</span><b>' + esc(row.v) + '</b></div>';
      }).join('');
    }
    var enBox = $('#cin-prompt-en');
    if (enBox && document.activeElement !== enBox) enBox.value = p.en;
    var koBox = $('#cin-prompt-ko');
    if (koBox && document.activeElement !== koBox) koBox.value = p.ko;

    var lens = p.parts.lens;
    var cam = p.parts.camera;
    var foc = p.parts.focal;
    var ap = p.parts.aperture;
    var note = $('#cin-look-note');
    if (note) {
      note.innerHTML = en
        ? '<b>' + esc(cam.name) + '</b> · ' + esc(lens.name) + ' · ' + foc.mm + 'mm · ' + ap.id + ' — ' + esc(lens.look) + ', ' + esc(cam.look) + '.'
        : '<b>' + esc(cam.ko) + '</b> · ' + esc(lens.ko) + ' · ' + foc.mm + 'mm · ' + ap.id + ' — ' + esc(lens.lookKo) + ', ' + esc(cam.lookKo) + '.';
    }

    var frame = $('#cin-frame');
    if (frame) {
      var ratio = byId(RATIOS, ui.data.ratio);
      frame.style.setProperty('--cin-ar', ratio.ar);
      frame.style.setProperty('--cin-w', String(ratio.w));
      frame.style.setProperty('--cin-h', String(ratio.h));
      var tag = $('#cin-frame-tag');
      if (tag) tag.textContent = ratio.id + ' · ' + p.state.focal + 'mm · ' + p.state.aperture;
      var sub = $('#cin-frame-sub');
      if (sub) sub.textContent = labelOf(byId(LIGHTS, p.state.light)) + ' / ' + labelOf(byId(MOODS, p.state.mood));
    }

    var freeNote = $('#cin-free-note');
    if (freeNote) {
      freeNote.textContent = en
        ? 'Free: build and copy prompts with no key. Add a key below to test-generate here.'
        : '무료: 키 없이 프롬프트까지. 아래에 키를 넣으면 이 브라우저에서 바로 생성합니다.';
    }

    var count = $('#cin-count');
    if (count) count.textContent = en ? CAMERAS.length + ' bodies · ' + LENSES.length + ' lenses · ' + FOCALS.length + ' focal lengths · ' + APERTURES.length + ' apertures' : CAMERAS.length + '종 바디 · ' + LENSES.length + '종 렌즈 · 초점거리 ' + FOCALS.length + '단 · 조리개 ' + APERTURES.length + '단';
  }

  function renderCutPicker() {
    var list = cuts();
    var host = $('#cin-cut-pick');
    if (host) {
      host.innerHTML = list.length
        ? list.map(function (c) {
            return '<option value="' + c.index + '">' + (c.index + 1) + '컷 · ' + esc((c.headline || '').slice(0, 22)) + '</option>';
          }).join('')
        : '<option value="">컷 없음</option>';
    }
    var applyBtn = $('#btn-cin-apply');
    if (applyBtn) applyBtn.disabled = !list.length;
    var seed = $('#btn-cin-seed-script');
    if (seed) seed.disabled = !list.length;
  }

  function renderByok() {
    var id = ui.data.provider;
    var e = providerEntry(ui.data, id);
    var host = $('#cin-providers');
    if (host && !host.children.length) {
      host.innerHTML = PROVIDERS.map(function (p) {
        return '<button type="button" class="cin-provider" role="radio" aria-checked="false" data-cin-provider="' + p.id + '"><b>' + esc(p.name) + '</b><small>' + esc(p.tag) + '</small></button>';
      }).join('');
    }
    $$('#cin-providers .cin-provider').forEach(function (b) {
      var on = b.getAttribute('data-cin-provider') === id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    var keyInput = $('#cin-key');
    if (keyInput && document.activeElement !== keyInput) keyInput.value = e.key;
    var modelInput = $('#cin-model');
    if (modelInput && document.activeElement !== modelInput) modelInput.value = e.model;
    var note = $('#cin-provider-note');
    if (note) {
      var p = byId(PROVIDERS, id);
      note.innerHTML = '<b>' + esc(p.name) + '</b><span> · </span><span>' + esc(p.note) + '</span> <a href="' + p.docsUrl + '" target="_blank" rel="noopener noreferrer">' + esc(p.docs) + ' ↗</a>';
    }
    var state = $('#cin-key-state');
    if (state) {
      if (e.key) {
        state.hidden = false;
        state.innerHTML = '<span>저장된 키</span><code>' + esc(maskKey(e.key)) + '</code><span class="badge-lock">localStorage · 이 브라우저에만</span>';
      } else {
        state.hidden = true;
        state.innerHTML = '';
      }
    }
    var delBtn = $('#btn-cin-forget');
    if (delBtn) delBtn.hidden = !e.key;
    var genBtn = $('#btn-cin-generate');
    if (genBtn) {
      genBtn.disabled = ui.busy;
      genBtn.textContent = ui.busy ? (isEn() ? 'Generating…' : '만드는 중…') : (isEn() ? 'Generate test image' : '테스트 이미지 생성');
    }
  }

  function setStatus(text, tone) {
    var el = $('#cin-gen-status');
    if (!el) return;
    el.textContent = text || '';
    el.setAttribute('data-state', tone || '');
  }

  function renderResult() {
    var box = $('#cin-result');
    if (!box) return;
    if (!ui.result) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = '<figure class="cin-shot">' +
      '<img id="cin-result-img" src="' + esc(ui.result.url) + '" alt="생성된 시네마 컷 이미지" referrerpolicy="no-referrer" />' +
      '<figcaption><b>' + esc(ui.result.provider) + '</b> · ' + esc(ui.result.model) + ' · ' + esc(ui.result.ratio) + '</figcaption>' +
      '</figure>' +
      '<div class="cin-result-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" id="btn-cin-to-cut">컷에 넣기</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="btn-cin-download">내려받기</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="btn-cin-regen">다시 생성</button>' +
      '</div>';
    var toCut = $('#btn-cin-to-cut');
    if (toCut) toCut.addEventListener('click', applyResultImage);
    var dl = $('#btn-cin-download');
    if (dl) dl.addEventListener('click', downloadResult);
    var re = $('#btn-cin-regen');
    if (re) re.addEventListener('click', function () { doGenerate(); });
  }

  function persist() {
    ui.data.sel = ui.sel;
    saveStore(ui.data);
  }

  function setSel(key, value) {
    ui.sel[key] = value;
    persist();
    renderCatalog();
    renderPreview();
  }

  /* ── 동작 ─────────────────────────────────────────────── */
  function copy(kind) {
    var p = buildPrompt(ui.sel);
    var text = kind === 'ko' ? p.ko : p.en;
    copyText(text).then(function () {
      toast(kind === 'ko' ? '한글 프롬프트를 복사했습니다' : '영문 프롬프트를 복사했습니다', 'ok');
    }).catch(function () {
      var box = kind === 'ko' ? $('#cin-prompt-ko') : $('#cin-prompt-en');
      if (box) { box.focus(); box.select(); }
      toast('복사하지 못했습니다. 선택된 글을 Ctrl+C로 복사하세요.', 'error');
    });
  }

  function applyPrompt() {
    var list = cuts();
    if (!list.length) { toast('컷이 없습니다. 스토리보드를 먼저 만드세요.', 'error'); return; }
    var sel = $('#cin-cut-pick');
    var index = Number(sel && sel.value);
    if (!isFinite(index)) index = 0;
    var p = buildPrompt(ui.sel);
    if (!setCutPrompt(index, p.en)) { toast('컷에 심지 못했습니다.', 'error'); return; }
    toast((index + 1) + '번 컷에 시네마 프롬프트를 심었습니다. AI 컷 이미지가 이 프롬프트를 씁니다.', 'ok');
    var status = $('#cin-apply-status');
    if (status) status.textContent = (index + 1) + '번 컷에 적용됨 · ' + p.en.slice(0, 64) + '…';
  }

  function seedFromCut(ev) {
    var list = cuts();
    if (!list.length) return;
    var sel = ev && ev.target ? ev.target : $('#cin-cut-pick');
    var index = Number(sel && sel.value);
    var c = list[index] || list[0];
    if (!c) return;
    var subject = [c.headline, c.sub].filter(Boolean).join(' — ');
    ui.sel.subject = subject.slice(0, SUBJECT_MAX);
    var input = $('#cin-subject');
    if (input) input.value = ui.sel.subject;
    persist();
    renderPreview();
    toast((c.index + 1) + '번 컷 문장을 장면 설명으로 가져왔습니다');
  }

  function onGenerate() {
    doGenerate();
  }

  function doGenerate() {
    if (ui.busy) return;
    var data = loadStore();
    var e = providerEntry(data, data.provider);
    var key = (($('#cin-key') && $('#cin-key').value) || e.key || '').trim();
    var model = (($('#cin-model') && $('#cin-model').value) || e.model || '').trim();
    var p = buildPrompt(ui.sel);
    if (!key) {
      setStatus('키를 넣으면 이 브라우저에서 바로 생성합니다. 지금은 프롬프트 복사로 무료로 쓸 수 있습니다.', 'warn');
      var keyInput = $('#cin-key');
      if (keyInput) keyInput.focus();
      return;
    }
    ui.data.provider = data.provider;
    ui.data.entries[data.provider] = { key: key, model: model };
    saveStore(ui.data);
    ui.busy = true;
    renderByok();
    setStatus('이미지를 만드는 중… (5~40초)', 'busy');
    generate({ provider: data.provider, key: key, model: model, prompt: p.en, ratio: ui.data.ratio }).then(function (res) {
      ui.result = res;
      renderResult();
      setStatus('이미지를 받았습니다. “컷에 넣기”를 누르면 적용됩니다.', 'ok');
    }).catch(function (err) {
      setStatus((err && err.message) || '이미지 생성에 실패했습니다.', 'error');
    }).then(function () {
      ui.busy = false;
      renderByok();
    });
  }

  function applyResultImage() {
    if (!ui.result) return;
    var sel = $('#cin-cut-pick');
    var index = Number(sel && sel.value);
    if (!isFinite(index)) index = 0;
    var btn = $('#btn-cin-to-cut');
    if (btn) btn.disabled = true;
    setStatus('이미지를 컷 크기에 맞춰 줄이는 중…', 'busy');
    toDataUrl(ui.result.url).then(function (dataUrl) {
      if (!setCutImage(index, dataUrl)) throw new Error('컷에 넣지 못했습니다. 스토리보드를 먼저 만드세요.');
      setStatus((index + 1) + '번 컷에 이미지를 넣었습니다.', 'ok');
      toast((index + 1) + '번 컷에 시네마 이미지를 넣었습니다', 'ok');
    }).catch(function (err) {
      setStatus(((err && err.message) || '이미지를 컷에 넣지 못했습니다.') + ' 이미지를 새 탭에서 열어 저장한 뒤 “사진/영상”으로 넣어 주세요.', 'error');
    }).then(function () {
      if (btn) btn.disabled = false;
    });
  }

  function downloadResult() {
    if (!ui.result) return;
    var a = document.createElement('a');
    a.href = ui.result.url;
    a.download = 'cinema-shot-' + Date.now() + '.png';
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 400);
  }

  function forgetKey() {
    var data = loadStore();
    data.entries[data.provider] = { key: '', model: (data.entries[data.provider] || {}).model || '' };
    saveStore(data);
    ui.data = data;
    var keyInput = $('#cin-key');
    if (keyInput) keyInput.value = '';
    renderByok();
    setStatus('이 브라우저에서 키를 지웠습니다.', 'ok');
  }

  function bind() {
    var view = $('#view-cinema');
    if (!view) return;

    view.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-cin-camera],[data-cin-lens],[data-cin-focal],[data-cin-ap],[data-cin-light],[data-cin-mood],[data-cin-ratio],[data-cin-provider],[data-cin-random]') : null;
      if (!t) return;
      if (t.hasAttribute('data-cin-camera')) return setSel('camera', t.getAttribute('data-cin-camera'));
      if (t.hasAttribute('data-cin-lens')) return setSel('lens', t.getAttribute('data-cin-lens'));
      if (t.hasAttribute('data-cin-focal')) return setSel('focal', Number(t.getAttribute('data-cin-focal')));
      if (t.hasAttribute('data-cin-ap')) return setSel('aperture', t.getAttribute('data-cin-ap'));
      if (t.hasAttribute('data-cin-light')) return setSel('light', t.getAttribute('data-cin-light'));
      if (t.hasAttribute('data-cin-mood')) return setSel('mood', t.getAttribute('data-cin-mood'));
      if (t.hasAttribute('data-cin-provider')) {
        ui.data.provider = byId(PROVIDERS, t.getAttribute('data-cin-provider')).id;
        saveStore(ui.data);
        renderByok();
        setStatus('', '');
        return;
      }
      if (t.hasAttribute('data-cin-ratio')) {
        ui.data.ratio = byId(RATIOS, t.getAttribute('data-cin-ratio')).id;
        saveStore(ui.data);
        renderCatalog();
        renderPreview();
        return;
      }
      if (t.hasAttribute('data-cin-random')) {
        var r = randomShot();
        Object.keys(r).forEach(function (k) { ui.sel[k] = r[k]; });
        persist();
        renderCatalog();
        renderPreview();
        toast('랜덤 샷을 뽑았습니다');
      }
    });

    var subject = $('#cin-subject');
    if (subject) {
      subject.addEventListener('input', function () {
        ui.sel.subject = subject.value.slice(0, SUBJECT_MAX);
        persist();
        renderPreview();
      });
    }

    var copyEn = $('#btn-cin-copy-en');
    if (copyEn) copyEn.addEventListener('click', function () { copy('en'); });
    var copyKo = $('#btn-cin-copy-ko');
    if (copyKo) copyKo.addEventListener('click', function () { copy('ko'); });
    var apply = $('#btn-cin-apply');
    if (apply) apply.addEventListener('click', applyPrompt);
    var seed = $('#btn-cin-seed-script');
    if (seed) seed.addEventListener('click', seedFromCut);
    var gen = $('#btn-cin-generate');
    if (gen) gen.addEventListener('click', onGenerate);
    var forget = $('#btn-cin-forget');
    if (forget) forget.addEventListener('click', forgetKey);
    var keyToggle = $('#btn-cin-reveal');
    if (keyToggle) {
      keyToggle.addEventListener('click', function () {
        var input = $('#cin-key');
        if (!input) return;
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        keyToggle.textContent = show ? '가리기' : '보기';
      });
    }
  }

  function mount() {
    if (ui.mounted) return true;
    if (!$('#view-cinema')) return false;
    ui.data = loadStore();
    ui.sel = normalize(ui.data.sel);
    ui.data.ratio = byId(RATIOS, ui.data.ratio).id;
    var input = $('#cin-subject');
    if (input) input.value = ui.sel.subject || '';
    bind();
    ui.mounted = true;
    enter();
    return true;
  }

  function enter() {
    if (!ui.mounted && !mount()) return;
    renderCatalog();
    renderPreview();
    renderByok();
    renderCutPicker();
    renderResult();
  }

  /* 언어 토글이 눌리면 이 화면의 동적 문구를 다시 그린다 */
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.onetap-lang-toggle')) setTimeout(function () { if (ui.mounted) enter(); }, 0);
    }, true);
  }

  root.ShortsCinema = {
    VERSION: VERSION,
    CAMERAS: CAMERAS,
    LENSES: LENSES,
    FOCALS: FOCALS,
    APERTURES: APERTURES,
    LIGHTS: LIGHTS,
    MOODS: MOODS,
    RATIOS: RATIOS,
    PROVIDERS: PROVIDERS,
    DEFAULTS: DEFAULTS,
    normalize: normalize,
    buildPrompt: buildPrompt,
    summary: summary,
    randomShot: randomShot,
    maskKey: maskKey,
    pickImage: pickImage,
    providerEntry: providerEntry,
    loadStore: loadStore,
    saveStore: saveStore,
    generate: generate,
    mount: mount,
    enter: enter,
    _storeKey: STORE_KEY
  };
})(typeof self !== 'undefined' ? self : this);
