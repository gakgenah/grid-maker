const LS_KEY='ig_grid_final';
let tiles=[],preview=null;

function handlePresetChange(){
  customSize.classList.toggle('hidden',preset.value!=='custom');
}

function getRes(){
  if(preset.value==='4:5')return{w:1080,h:1350};
  if(preset.value==='1:1')return{w:1080,h:1080};
  if(preset.value==='9:16')return{w:1080,h:1920};
  return{w:+customW.value,h:+customH.value};
}

function generate(){
  const f=imageInput.files[0];
  if(!f)return alert('Upload dulu');
  const r=new FileReader();
  r.onload=()=>preview=r.result;
  r.readAsDataURL(f);
  const img=new Image();
  img.src=URL.createObjectURL(f);
  img.onload=()=>{draw(img,+rows.value);save();}
}

function draw(img,rows){
  profileGrid.innerHTML='';tiles=[];
  const {w,h}=getRes(),cols=3;
  const big=document.createElement('canvas');
  big.width=w*cols;big.height=h*rows;
  big.getContext('2d').drawImage(img,0,0,big.width,big.height);

  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    c.getContext('2d').drawImage(big,x*w,y*h,w,h,0,0,w,h);
    tiles.push(c);

    const wrap=document.createElement('div');
    wrap.className='tile';
    const im=document.createElement('img');
    im.src=c.toDataURL('image/jpeg',.85);
    const badge=document.createElement('span');
    badge.className='order';
    badge.textContent=rows*3-(tiles.length-1);

    wrap.onclick=()=>share(c,wrap);
    wrap.append(im,badge);
    profileGrid.append(wrap);
  }
}

function share(canvas,el){
  document.querySelectorAll('.tile').forEach(t=>t.classList.remove('selected'));
  el.classList.add('selected');
  canvas.toBlob(b=>{
    const file=new File([b],'ig.jpg',{type:'image/jpeg'});
    navigator.canShare&&navigator.canShare({files:[file]})
      ?navigator.share({files:[file]})
      :alert('Share hanya di HP');
  },'image/jpeg',1);
}

function downloadGridZIP(){
  const zip=new JSZip();
  [...tiles].reverse().forEach((c,i)=>{
    zip.file(`IG_${String(i+1).padStart(2,'0')}.jpg`,
      c.toDataURL('image/jpeg',1).split(',')[1],{base64:true});
  });
  zip.generateAsync({type:'blob'}).then(b=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(b);
    a.download='instagram_grid.zip';
    a.click();
  });
}

function save(){
  localStorage.setItem(LS_KEY,JSON.stringify({
    preview,rows:rows.value,preset:preset.value,
    w:customW.value,h:customH.value
  }));
}

window.onload=()=>{
  const s=JSON.parse(localStorage.getItem(LS_KEY)||'null');
  if(!s)return;
  rows.value=s.rows;preset.value=s.preset;
  customW.value=s.w;customH.value=s.h;
  handlePresetChange();
  const img=new Image();
  img.src=s.preview;
  img.onload=()=>draw(img,+s.rows);
};
