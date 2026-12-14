// Only publish client IDs, a Supabase publishable key, and a relay endpoint.
function publicConfig(env){
  const config={};
  const rules={
    ALUN_GOOGLE_CLIENT_ID:/^[a-z0-9-]+\.apps\.googleusercontent\.com$/i,
    ALUN_SPOTIFY_CLIENT_ID:/^[a-f0-9]{32}$/i,
    ALUN_ROOMS_URL:/^wss:\/\/[a-z0-9.-]+(?::\d+)?(?:\/[a-z0-9_./-]*)?$/i,
    ALUN_AUTH_ORIGIN:/^https:\/\/[a-z0-9]+\.supabase\.co$/,
    ALUN_AUTH_PUBLIC_KEY:/^sb_publishable_[A-Za-z0-9_-]{10,}$/
  };
  for(const [name,pattern] of Object.entries(rules)){
    const v=env[name]?.trim();
    if(v&&pattern.test(v))config[name]=v;
  }
  if(!(config.ALUN_AUTH_ORIGIN&&config.ALUN_AUTH_PUBLIC_KEY)){
    delete config.ALUN_AUTH_ORIGIN;
    delete config.ALUN_AUTH_PUBLIC_KEY;
  }
  return config;
}
module.exports=(_req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Cache-Control','public,max-age=60');
  res.status(200).json(publicConfig(process.env));
};
module.exports.publicConfig=publicConfig;
