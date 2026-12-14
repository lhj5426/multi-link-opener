(function(){
  var FIELDS=[
    {name:"sel_border",          key:"usd_sel_border",          def:"#00ffff"},
    {name:"sel_border_width",    key:"usd_sel_border_width",    def:"12"},
    {name:"marker_bg",           key:"usd_marker_bg",           def:"#ff2d55"},
    {name:"marker_text",         key:"usd_marker_text",         def:"#ffffff"},
    {name:"marker_stroke",       key:"usd_marker_stroke",       def:"#000000"},
    {name:"marker_stroke_width", key:"usd_marker_stroke_width", def:"2"},
    {name:"rect_border",         key:"usd_rect_border",         def:"#00ffff"},
    {name:"rect_border_width",   key:"usd_rect_border_width",   def:"2"},
    {name:"batch_size",          key:"usd_batch_size",          def:"3"}
  ];
  var WL_KEY="usd_whitelist";
  document.addEventListener("DOMContentLoaded",function(){
    var form=document.forms.cfg_form;
    var load={};FIELDS.forEach(function(f){load[f.key]=f.def});
    chrome.storage.sync.get(load,function(saved){
      FIELDS.forEach(function(f){
        var input=form[f.name];
        if(!input)return;
        input.value=saved[f.key]||f.def;
        input.addEventListener("input",function(){
          var set={};set[f.key]=input.value;chrome.storage.sync.set(set);
        });
        if(input.type==="number"){
          input.addEventListener("wheel",function(e){
            if(document.activeElement===input)return;
            e.preventDefault();
            var step=parseFloat(input.step)||1;
            var min=input.min!==""?parseFloat(input.min):-Infinity;
            var max=input.max!==""?parseFloat(input.max):Infinity;
            var cur=parseFloat(input.value);
            if(!isFinite(cur))cur=0;
            var next=cur+(e.deltaY<0?step:-step);
            if(next<min)next=min;
            if(next>max)next=max;
            input.value=String(next);
            input.dispatchEvent(new Event("input",{bubbles:true}));
          },{passive:false});
        }
      });
    });
    initBatchToggle(form);
    initWhitelist();
  });

  function initBatchToggle(form){
    var chk=form["batch_enable"],num=form["batch_size"];
    if(!chk)return;
    chrome.storage.sync.get({usd_batch_enable:"1"},function(v){
      chk.checked=!(v.usd_batch_enable==="0"||v.usd_batch_enable===!1);
      if(num)num.disabled=!chk.checked;
      chk.addEventListener("change",function(){
        chrome.storage.sync.set({usd_batch_enable:chk.checked?"1":"0"});
        if(num)num.disabled=!chk.checked;
      });
    });
  }

  function loadWL(cb){
    chrome.storage.sync.get({usd_whitelist:"{}"},function(v){
      var obj={};
      try{obj=JSON.parse(v.usd_whitelist)||{}}catch(e){obj={}}
      cb(obj);
    });
  }
  function saveWL(obj){chrome.storage.sync.set({usd_whitelist:JSON.stringify(obj)})}

  function initWhitelist(){
    loadWL(function(obj){renderList(obj)});
    document.getElementById("wl_add").addEventListener("click",function(){
      var inp=document.getElementById("wl_domain");
      var dom=inp.value.trim().toLowerCase();
      if(!dom)return;
      loadWL(function(obj){
        if(!obj.hasOwnProperty(dom))obj[dom]="";
        saveWL(obj);
        inp.value="";
        renderList(obj);
      });
    });
  }

  function renderList(obj){
    var list=document.getElementById("wl_list");
    list.innerHTML="";
    Object.keys(obj).forEach(function(domain){
      var li=document.createElement("li");
      li.style.border="1px solid #ddd";li.style.padding="8px";li.style.marginBottom="8px";
      var head=document.createElement("div");
      head.style.display="flex";head.style.justifyContent="space-between";head.style.alignItems="center";head.style.marginBottom="6px";
      var title=document.createElement("strong");title.textContent=domain;
      var del=document.createElement("button");del.type="button";del.textContent="删除";
      del.addEventListener("click",function(){delete obj[domain];saveWL(obj);renderList(obj)});
      head.appendChild(title);head.appendChild(del);
      var ta=document.createElement("textarea");
      ta.rows=3;ta.value=obj[domain]||"";
      ta.style.width="100%";ta.style.boxSizing="border-box";ta.style.fontFamily="monospace";ta.style.fontSize="13px";
      ta.placeholder="每行一个白名单关键字，如 baiduyun";
      ta.addEventListener("input",function(){obj[domain]=ta.value;saveWL(obj)});
      li.appendChild(head);li.appendChild(ta);list.appendChild(li);
    });
    if(!Object.keys(obj).length){
      var tip=document.createElement("li");
      tip.style.color="#999";tip.style.fontSize="13px";
      tip.textContent="暂无规则。添加域名后，在该域名下的网页中只可选中匹配关键字的链接。";
      list.appendChild(tip);
    }
  }
})();
