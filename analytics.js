/* ValU_Demo · one client set per document. The standalone preview imports none. */
(() => {
  'use strict';
  if (window.ValuAnalytics || location.hash.startsWith('#/preview/') || /\/preview\//.test(location.pathname)) return;
  const cfg = window.ValuRuntime;
  const unavailable = /\/unavailable\/(index\.html)?$/.test(location.pathname);
  const statuses = {analytics: 'loading', replay: 'loading', engagement: 'loading', experiment: 'loading'};
  const faults = new Set();
  let client, experiment, user, selected, assignment;
  let properties = {};
  const currentAttribution = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','referrer','referring_domain'];
  const fields = new Set((
    'country city region currency demo_batch app_version account_age_days customer_tier device_type has_prior_repayment is_first_repayment ' +
    'experiment_variant experiment_flag variant flag_key marketing_channel initial_channel initial_source initial_marketing_channel ' +
    'journey journey_id installment_id phase initial_payment_method payment_method payment_attempt_number payment_status reason error_code ' +
    'still_due retry_responsive recovery_eligible installment_egp installment_jod collection_egp collection_jod merchant gmv_egp cashback_egp ' +
    'allocated_spend_egp campaign_id campaign_group days_since_prior_electronics_purchase'
  ).split(' ').concat(currentAttribution, currentAttribution.map(k => 'initial_' + k),
    ['Domain','URL','Location','Path','Title','Counter'].map(k => '[Amplitude] Page ' + k)));
  const clean = props => Object.fromEntries(Object.entries(props || {}).filter(([k,v]) =>
    fields.has(k) && ['number','boolean','string'].includes(typeof v) && v !== '' && v !== '(none)'));
  const geo = p => ({country:p.country, city:p.city, region:p.region, ...(p.app_version && {app_version:p.app_version})});
  const report = code => {
    if (!faults.has(code)) console.warn('[ValU] ' + code);
    faults.add(code);
    return false;
  };
  const bounded = (promise, ms, fallback) => {
    let timer;
    return Promise.race([promise,new Promise(done => { timer = setTimeout(() => done(fallback),ms); })])
      .finally(() => clearTimeout(timer));
  };
  function load(src, integrity) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      if (integrity) { script.integrity = 'sha384-' + integrity; script.crossOrigin = 'anonymous'; }
      const timer = setTimeout(() => { script.remove(); reject(Error('SDK load timeout')); }, 5000);
      script.onload = () => { clearTimeout(timer); resolve(); };
      script.onerror = () => { clearTimeout(timer); reject(Error('SDK load error')); };
      document.head.appendChild(script);
    });
  }
  function record(name, props) {
    try {
      if (localStorage.getItem('valu:record') !== '1') return;
      const rows = JSON.parse(localStorage.getItem('valu:events') || '[]');
      rows.push({event_type:name, time:Date.now(), event_properties:clean(props)});
      localStorage.setItem('valu:events', JSON.stringify(rows.slice(-250)));
    } catch { report('Local recorder unavailable'); }
  }
  // Pinned SDKs from the US browser snippet. Avoid its automatic secondary initialization.
  const analyticsReady = (async () => {
    const [analytics, replay] = await Promise.allSettled([
      load('https://cdn.amplitude.com/libs/analytics-browser-2.42.4-min.js.gz','lKBFu+lrE+l3rHaNqttqd3e3ga1kwCKyeO1JiVVq2NlrrkHTdt8SobN3bqqLSKSw'),
      load('https://cdn.amplitude.com/libs/plugin-session-replay-browser-1.32.1-min.js.gz','hWmXGSUzyw8M7w4rJJlIFGzPeQ65AgJf1YvcH6h4TZPbl20L+aSsZmLLdaPw+J7m')
    ]);
    if (analytics.status !== 'fulfilled' || !window.amplitude?.init) throw Error();
    const amp = window.amplitude;
    // Remote overrides must not generate duplicate pages, automatic business events or capture login text.
    amp.add({name:'valu-explicit-events', type:'before', execute: async event => {
      if (!user) return null;
      if (event.event_type.startsWith('[Amplitude] ') && !event.event_properties?.demo_batch) {
        if (!unavailable || !['[Amplitude] Rage Click','[Amplitude] Dead Click'].includes(event.event_type)) return null;
        event.event_properties = {...properties, ...event.event_properties};
      }
      return {...event, ...geo(properties)};
    }});
    if (replay.status === 'fulfilled' && window.sessionReplay?.plugin) {
      amp.add(window.sessionReplay.plugin({sampleRate:1,privacyConfig:{
        defaultMaskLevel:'medium', maskSelector:['.amp-mask','input','textarea'], blockSelector:['.amp-block']
      }}));
      statuses.replay = 'registered';
    } else {
      statuses.replay = 'missing';
      report('Session Replay missing');
    }
    await amp.init(cfg.apiKey, {
      serverZone:cfg.serverZone, fetchRemoteConfig:true, identityStorage:'localStorage',
      flushIntervalMillis:500, flushQueueSize:10, trackingOptions:{ipAddress:false},
      autocapture:unavailable ? {
        sessions:false, attribution:false, pageViews:false, formInteractions:false, fileDownloads:false,
        elementInteractions:false, networkTracking:false, webVitals:false, frustrationInteractions:true
      } : false
    }).promise;
    if (document.body?.dataset.route === 'login' && amp.getUserId()) {
      amp.reset();
      await amp.setSessionId(Date.now()).promise;
    }
    client = amp;
    statuses.analytics='initialized';
    return true;
  })().catch(() => { statuses.analytics='unavailable'; return report('Analytics initialization failed'); });

  const featureLoaded = load('https://unpkg.com/@amplitude/experiment-js-client@1.15.5/dist/experiment.umd.js',
    '0m5aw+vfLqScRQeeTEYcnQHBOWJNvtLRjcIP8o9iDjatib4suWgG8qxKkmq5F0k5').then(() => true, () => false);
  const featureReady = (async () => {
    if (!await featureLoaded || !window.Experiment?.initializeWithAmplitudeAnalytics || !await analyticsReady) throw Error();
    if (!cfg.deploymentKey) {
      statuses.experiment='deployment required';
      return report('Missing Feature Experiment client deployment');
    }
    experiment = window.Experiment.initializeWithAmplitudeAnalytics(cfg.deploymentKey,{
      serverZone:cfg.serverZone, automaticExposureTracking:false, automaticFetchOnAmplitudeIdentityChange:false,
      fetchTimeoutMillis:3500, retryFetchOnFailure:false, pollOnStart:false
    });
    statuses.experiment='initialized';
    return true;
  })().catch(() => { statuses.experiment='unavailable'; return report('Feature Experiment initialization failed'); });

  // Register the engagement plugin only after analytics.init resolves, before the snippet fallback can run.
  const engagementReady = (async () => {
    if (!await analyticsReady) throw Error();
    await load('https://cdn.amplitude.com/script/' + cfg.apiKey + '.engagement.js');
    await client.add(window.engagement.plugin({serverZone:cfg.serverZone})).promise;
    statuses.engagement='registered';
    return true;
  })().catch(() => { statuses.engagement='unavailable'; return report('Guides and Surveys initialization failed'); });

  let queue = Promise.resolve();
  function ordered(task) {
    queue = queue.then(task).catch(() => report('SDK action failed'));
    return queue;
  }
  function observe(operation) {
    operation.promise.then(result => {
      if (result?.code && result.code !== 200) report('Analytics delivery failed');
    }).catch(() => report('Analytics delivery failed'));
  }
  function identify(id, props) {
    const next = clean(props);
    if (!/^user_[a-f0-9-]{36}$/i.test(id) || !next.country || !next.demo_batch) return Promise.resolve(report('Invalid demo identity'));
    return ordered(async () => {
      if (!await analyticsReady) return false;
      if (client.getUserId() && client.getUserId() !== id) {
        await client.flush().promise;
        client.reset();
        await client.setSessionId(Date.now()).promise;
      }
      if (user !== id) { assignment = undefined; selected = undefined; }
      user=id;
      properties=next;
      client.setUserId(id);
      const update = new client.Identify();
      for (const [key,value] of Object.entries(next)) update.set(key,value);
      for (const key of currentAttribution) if (!(key in next)) update.unset(key);
      observe(client.identify(update, geo(next)));
      return true;
    });
  }
  function track(name, props) {
    const next = clean(props);
    return ordered(async () => {
      if (!client || !user || user !== client.getUserId()) return report('Event blocked before identify');
      const payload = {...properties,...next};
      if (name === '$exposure') {
        if (payload.variant !== selected || !selected || payload.experiment_variant !== selected || payload.flag_key !== cfg.flagKey)
          return report('Exposure did not match fetched assignment');
      }
      record(name,payload);
      observe(client.track(name,payload,{...geo(payload),insert_id:crypto.randomUUID()}));
      return true;
    });
  }
  // The app calls this only on the first eligible Home return. Variant access never sends an exposure.
  function assign() {
    if (!assignment) assignment = (async () => {
      await queue;
      if (!user || !await bounded(featureReady,4500,false)) return null;
      const id=user;
      experiment.clear();
      await experiment.fetch({user_id:id, device_id:client.getDeviceId(),user_properties:properties},
        {flagKeys:[cfg.flagKey]});
      const v=experiment.variant(cfg.flagKey);
      const choice=v?.key || v?.value;
      if (id!==user || !['control','treatment'].includes(choice)) {
        report('No valid recovery assignment returned');
        return null;
      }
      selected=choice;
      return selected;
    })().catch(() => { report('Assignment failed'); return null; });
    return assignment;
  }
  async function flush() {
    const complete = await bounded(queue.then(async () => {
      if (!client && !await analyticsReady) return false;
      await client.flush().promise;
      return true;
    }),5000,false);
    if (!complete) report('Flush did not complete');
    return complete;
  }
  async function logout() {
    await flush();
    experiment?.clear();
    user=selected=assignment=undefined;
    properties={};
    if (client) {
      client.reset();
      await client.setSessionId(Date.now()).promise;
    }
  }
  const sdkCheck = () => ({
    projectId:cfg.projectId, ...statuses, errors:[...faults], identified:!!user && client?.getUserId()===user,
    Experiment:!!window.Experiment, webExperiment:!!window.webExperiment, WebExperiment:!!window.WebExperiment,
    featureClient:!!experiment?.fetch, guidesPlugin:!!window.engagement?.plugin, replayPlugin:!!window.sessionReplay?.plugin,
    configuredMask:'medium', effectiveMask:'verify in project', delivery:'verify in Amplitude'
  });
  async function trackThenGo(name,props,url) {
    await track(name,props);
    await flush();
    location.assign(url);
  }
  window.ValuAnalytics=Object.freeze({identify,track,trackThenGo,assign,logout,flush,sdkCheck});
  window.addEventListener('pagehide',() => { if (client && user) void client.flush(); });
})();
