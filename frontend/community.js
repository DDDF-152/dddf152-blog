export function community(topic,signal){
  const address='/api/community?topic='+encodeURIComponent(topic);
  let id='';
  try{
    const key='journal.reader.v1';
    id=localStorage.getItem(key)||'';
    if(!/^[a-f0-9]{64}$/.test(id)){
      const bytes=crypto.getRandomValues(new Uint8Array(32));
      id=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      localStorage.setItem(key,id);
    }
  }catch{id=''}
  async function api(body,before){
    const headers={};
    if(id)headers['X-Reader']=id;
    if(body)headers['Content-Type']='application/json';
    let response,data;
    try{
      response=await fetch(address+(before?'&before='+before:''),{
        method:body?'POST':'GET',headers,body:JSON.stringify(body),credentials:'omit',
        signal:!body&&AbortSignal.any?AbortSignal.any([signal,AbortSignal.timeout(10000)]):AbortSignal.timeout(10000),cache:'no-store'
      });
      data=await response.json();
    }catch{throw Error('互动服务暂不可用，阅读不受影响。')}
    if(!response.ok)throw Error(data.error||'请稍后再试。');
    return data;
  }
  return {id,api}
}
