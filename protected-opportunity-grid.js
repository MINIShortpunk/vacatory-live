const data=window.VacatoryOpportunityData,geography=window.VacatoryJurisdictions,page=document.body.dataset.grid,isEventPage="events"===page,otherOpportunities="solicitor"===page&&"other"===new URLSearchParams(window.location?.search).get("view"),categories={solicitor:["training_contract","vacation_scheme","internship"],bar:["pupillage","mini_pupillage","devilling"]},typeLabels={training_contract:"Training contract",vacation_scheme:"Vacation scheme",internship:"Internship",pupillage:"Pupillage",mini_pupillage:"Mini-pupillage",devilling:"Devilling"},byId=e=>document.getElementById(e),form=byId("grid-filters"),[search,type,country,city]=["search","type","country","city"].map(e=>byId("grid-"+e)),status=byId("grid-status"),body=byId("grid-rows"),scroll=document.querySelector(".grid-scroll"),headings=[...scroll.querySelectorAll("[data-sort]")];let rows=[],sort=isEventPage?3:2,direction=1,currentPage=1,total=0,hasMore=false,requestVersion=0,debounceTimer,controller;function unique(e){return[...new Set(e.filter(Boolean))].sort((e,t)=>e.localeCompare(t,"en-GB"))}function setOptions(e,t,n){const i=e.value;e.replaceChildren(new Option(t,""),...n.map(e=>new Option(e,e))),n.includes(i)&&(e.value=i)}const locationIcons={England:"england",Scotland:"scotland",Wales:"wales","Northern Ireland":"ulster","Republic of Ireland":"ireland","United Kingdom":"united-kingdom",Online:"online"};function renderLocationIcons(e,t){const n=t.online?["Online"]:t.countries.length?t.countries:[t.cells[5]];e.className="grid-location-icons";for(const t of n){const n=locationIcons[t];if(!n){const n=document.createElement("span");n.textContent="—",n.title=t,n.setAttribute("aria-label",t),e.append(n);continue}const i=document.createElement("img");i.src="/assets/flags/"+n+".svg",i.alt=t,i.title=t,i.width=22,i.height=16,e.append(i)}}function render(){const t=rows;body.replaceChildren(...t.map(e=>{const t=document.createElement("tr");e.cells.forEach((n,i)=>{2!==i||isEventPage||(t.insertCell().textContent=e.opening);const o=t.insertCell();if(5!==i){if(o.textContent=n,1===i&&n.toLowerCase()!==e.type.toLowerCase()){const t=document.createElement("span");t.className="grid-type",t.textContent=e.type,o.append(t)}}else renderLocationIcons(o,e)});const n=t.insertCell();if(e.url){const t=document.createElement("a");t.href=e.url,t.textContent=isEventPage?"View event":e.apply?"Apply":"View details",t.setAttribute("aria-label",t.textContent+": "+e.cells[1]+" ("+e.cells[0]+")"),n.append(t)}else n.textContent="Link unavailable";return t})),scroll.hidden=!t.length,status.textContent=total===1?"1 listing":total?`${total} listings — page ${currentPage} of ${Math.ceil(total/25)}`:"No listings match these filters.";previous.disabled=currentPage===1;next.disabled=!hasMore;pager.hidden=!total||total<=25;for(const e of headings){const t=Number(e.dataset.sort)===sort,n=e.closest("th");t?n.setAttribute("aria-sort",1===direction?"ascending":"descending"):n.removeAttribute("aria-sort"),e.querySelector("span").textContent=t?1===direction?"▲":"▼":""}}
const pager=document.createElement("nav");
pager.setAttribute("aria-label","Listing pages");pager.className="grid-pagination";pager.hidden=true;
const previous=document.createElement("button"),next=document.createElement("button");
previous.type=next.type="button";previous.textContent="Previous page";next.textContent="Next page";previous.disabled=true;next.disabled=true;
pager.append(previous,next);scroll.after(pager);
const view=otherOpportunities?"other":page;
async function loadPage(){
  const version=++requestVersion;
  if(controller)controller.abort();
  controller=new AbortController();
  status.textContent="Loading listings…";
  previous.disabled=next.disabled=true;
  scroll.setAttribute("aria-busy","true");
  const q=new URLSearchParams({view,page:String(currentPage),limit:"25",sort:String(sort),direction:direction===1?"asc":"desc"});
  for(const [name,element] of Object.entries({search,type,country,city}))if(element.value.trim())q.set(name,element.value.trim());
  try{
    const reply=await client.functions.invoke("vacatory-grid-stage?"+q.toString(),{method:"GET",signal:controller.signal});
    if(version!==requestVersion)return;
    if(reply.error)throw reply.error;
    const result=reply.data;
    if(!result||!Array.isArray(result.items)||result.items.length>25||!result.filters)throw Error("Invalid listing response");
    rows=result.items;total=result.total;hasMore=result.hasMore;
    setOptions(type,"All types",result.filters.types);
    setOptions(country,"All countries",result.filters.countries);
    setOptions(city,"All cities",result.filters.cities);
    render();
  }catch(error){
    if(version!==requestVersion)return;
    console.error("Could not load listings:",error);
    status.textContent="Listings could not load. Please try again.";
    previous.disabled=currentPage===1;next.disabled=!hasMore;
  }finally{if(version===requestVersion)scroll.removeAttribute("aria-busy");}
}
function reload(){clearTimeout(debounceTimer);currentPage=1;loadPage();}
function scheduleSearch(){clearTimeout(debounceTimer);requestVersion++;if(controller)controller.abort();currentPage=1;status.textContent="Searching…";debounceTimer=setTimeout(loadPage,350);}
previous.addEventListener("click",()=>{if(currentPage>1){currentPage--;loadPage();}});
next.addEventListener("click",()=>{if(hasMore){currentPage++;loadPage();}});
search.addEventListener("input",scheduleSearch);
type.addEventListener("change",reload);
city.addEventListener("change",reload);
country.addEventListener("change",()=>{city.value="";reload();});
form.addEventListener("submit",e=>{e.preventDefault();reload();});
form.addEventListener("reset",e=>{e.preventDefault();search.value=type.value=country.value=city.value="";reload();});
for(const e of headings)e.addEventListener("click",()=>{const index=Number(e.dataset.sort);direction=sort===index?-direction:1;sort=index;reload();});
if(otherOpportunities){const title="Other legal opportunities";document.title=title+" | Vacatory";document.querySelector("h1").textContent=title;scroll.setAttribute("aria-label",title+" listings");scroll.querySelector("table").setAttribute("aria-label",title);headings[0].firstChild.data="Provider";}
loadPage();
