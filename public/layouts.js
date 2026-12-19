// The gallery, editor, live pages and standalone exports share this renderer.
export function professionalLayout(kind,parts){
 const {nav,intro,avatar,art,pictures,work,skills,education,career,highlights,services,contact}=parts
 const heading=`<div class="hero">${intro}</div>`
 const top=`<div class="proHead" id="about">${nav}`
 const end='</div>'
 const details=work+skills+career+education+highlights+contact
 switch(kind){
 case 'Blueprint':return top+'<div class="proSplit">'+heading+'<div class="blueprintBadge">'+avatar+'</div></div>'+end+skills+work+career+services+highlights+education+contact
 case 'Folio':return top+'<div class="folioByline">'+avatar+parts.label('Portfolio')+'</div>'+heading+end+work+career+education+skills+services+highlights+contact
 case 'Facet':return top+'<div class="proSplit"><div class="facets">'+pictures+'</div>'+heading+'</div>'+end+work+services+career+skills+education+highlights+contact
 case 'Ledger':return top+'<div class="proSplit">'+heading+'<div class="ledgerCard">'+avatar+skills+'</div></div>'+end+career+education+work+services+highlights+contact
 case 'Vector':return top+heading+'<div class="vectorBars" aria-hidden="true">'+Array.from({length:66},(_,i)=>'<i style="height:'+Math.round(18+75*Math.sin(i*.13)**2*(.5+i/135))+'%"></i>').join('')+'</div>'+end+work+skills+highlights+career+services+education+contact
 case 'Orbit':return top+`<div class="proSplit">${heading}<div class="orbital"><i></i><i></i><i></i>${avatar}</div></div>`+end+skills+work+services+career+highlights+education+contact
 case 'Pocket':return top+`<div class="proSplit"><div class="handset">${art('wave')}</div>${heading}</div>`+end+work+services+skills+highlights+career+education+contact
 case 'Signal':{
 const curves=Array.from({length:22},(_,j)=>`<path d="M-5 ${150-j*4} C140 ${-90+j*12} 190 ${280-j*8} 320 ${77+j*3} S490 ${180-j*13} 610 ${20+j*4}"/>`).join('')
 return top+heading+`<svg class="frequency" viewBox="0 0 600 185" aria-hidden="true" fill="none" stroke="currentColor">${curves}</svg>`+end+work+skills+highlights+services+education+career+contact
 }
 case 'Column':return top+`<div class="dossier"><div>${avatar}${skills}${education}</div><div>${heading}${career}${work}${services}${highlights}</div></div>`+end+contact
 case 'Vista':return top+`<div class="panorama">${art('horizon')}${avatar}</div>`+heading+end+work+highlights+career+skills+services+education+contact
 case 'Form':return top+heading+art('villa')+end+services+details
 case 'Executive':return top+`<div class="proSplit">${heading}${avatar}</div>`+end+services+career+work+highlights+skills+education+contact
 case 'Petal':return top+`<div class="proSplit">${art('bloom')}${heading}</div>`+end+work+services+highlights+career+skills+education+contact
 case 'Press':return top+`<div class="byline">${parts.label('Portfolio')} <span>◆</span> ${parts.label('Selected work')}</div>${heading}`+end+work+highlights+services+career+education+skills+contact
 case 'Lens':return top+heading+`<div class="strip">${pictures}</div>`+end+work+services+career+education+skills+highlights+contact
 case 'Mentor':return top+`<div class="roundel">${avatar}</div>`+heading+end+services+highlights+skills+work+career+education+contact
 case 'Vault':return top+end+`<div class="directory"><div>${avatar}${heading}</div><div>${work}${services}${career}${skills}${education}${highlights}</div></div>`+contact
 case 'Pulse':return top+`<div class="proSplit">${heading}<div class="speed" aria-hidden="true"><i></i><i></i><i></i></div></div>`+end+skills+services+work+highlights+career+education+contact
 case 'Brief':return top+`<div class="proSplit">${heading}<div class="seal">${avatar}</div></div>`+end+career+services+education+highlights+skills+work+contact
 case 'Lab':return top+`<div class="proSplit">${avatar}${heading}</div>`+end+highlights+education+career+skills+work+services+contact
 case 'Poster':return top+`<div class="proSplit">${heading}<div class="print">${art('orb')}</div></div>`+end+work+services+skills+highlights+career+education+contact
 }
}
export const examples=[
 ['Leah Bennett','Architect','I design quiet spaces shaped by light, materials and landscape.','Architecture,Interiors,AutoCAD','Courtyard house','Stone pavilion'],
 ['Omar Malik','Strategy Consultant','I help founders turn market research into clear growth plans.','Strategy,Market research,Analytics','Retail expansion','Customer interviews','ali'],
 ['Rose Hart','Floral Designer','Seasonal flowers and installations for weddings and intimate celebrations.','Floristry,Styling,Production','Spring tables','A garden wedding'],
 ['Amelia Stone','Writer & Editor','Essays, reporting and criticism on cities, culture and everyday life.','Writing,Editing,Reporting','The streets we share','Notes from a small city'],
 ['Lina Brooks','Photographer','Still life, interiors and landscapes in natural light.','Photography,Art direction,Lightroom','Wild stems','After the rain'],
 ['Maya Chen','Career Coach','I help graduates find their voice and prepare for their first interview.','Coaching,Workshops,Mentoring','Interview lab','Graduate workshops','maya'],
 ['Jules Park','Independent Designer','Selected work in brand identity, print and digital design.','Branding,Typography,Illustration','Forma Audio','Studio Notes'],
 ['Kai James','Performance Coach','Practical training plans for runners and endurance athletes.','Strength,Mobility,Running','Marathon programme','Team workshops'],
 ['Nadia Shah','Legal Consultant','I advise small businesses on contracts and commercial agreements.','Contracts,Negotiation,Research','Contract review','Founder resources'],
 ['Omar Aziz','Research Fellow','I study how public transport shapes access to education and employment.','Research,Mapping,Statistics','Urban mobility','Open transit data','ali'],
 ['Iris Lane','Art Director','Visual identities and digital campaigns for arts and culture.','Art direction,Motion,Branding','Plastic Forms','City sounds'],
 ['Sam Rivera','Cloud Engineer','I build reliable cloud infrastructure for teams shipping their first products.','AWS,Terraform,Docker','Deployment toolkit','Service health dashboard'],
 ['Zoe Lin','Mobile Product Designer','I design mobile experiences that make daily routines a little easier.','Figma,Prototyping,SwiftUI','Wave audio player','Transit planner'],
 ['Riya Shah','Data Scientist','I use forecasting and statistical models to help cities plan for changing travel patterns.','Python,SQL,Tableau','Transit demand forecast','Bike route analysis'],
 ['Ali Khan','Product Manager','I work with design and engineering teams to build tools for independent businesses.','Roadmaps,Analytics,User research','Merchant onboarding','Inventory insights','ali'],
 ['Maya Lee','UX Researcher','I study how people find, compare and book trips across unfamiliar places.','Interviews,Usability testing,Research synthesis','Journey mapping','Travel diary study','maya'],
 ['Ali Shah','Infrastructure Engineer','I build deployment pipelines for distributed teams and document the decisions behind them.','Linux,Docker,Go','Release manager','Container metrics','ali'],
 ['Maya Rose','Design Researcher','Field notes and case studies on designing for small businesses.','Research,Strategy,Facilitation','Independent shops','Market studies','maya'],
 ['Sara Park','Product Designer','I design digital experiences for brands in travel, culture and architecture.','Figma,Photography,Motion','Travel journal','House archive'],
 ['Hassan Ali','Financial Analyst','I turn operating data into financial forecasts for growing companies.','Excel,Power BI,SQL','Cash flow planner','Quarterly forecast','ali'],
 ['Ana Hasan','ML Engineer','I develop practical models to predict electricity demand and reduce waste.','Python,TensorFlow,SQL','Load forecasting','Grid insights']
]
export function demoData(i){
 const [name,role,bio,skills,a,b,photo]=examples[i-9]
 const model={name,role,bio,skills:skills.split(','),photo:photo?'/'+photo+'.jpg':'',availability:'Available for work',email:name.split(' ')[0].toLowerCase()+'@example.com',degree:'',year:'',school:'',projects:[{title:a},{title:b}]}
 if(i===10||i===14)model.services=[{title:i===10?'Growth strategy':'Career planning'},{title:i===10?'Market analysis':'Interview preparation'}]
 if(i===18)model.publications=[{title:'Mapping access to opportunity',detail:'Urban Studies Review · 2025'},{title:'Transit networks and student mobility',detail:'Regional Planning Journal · 2024'}]
 if(i===13)model.projects=[{title:a,image:'/bloom.jpg'},{title:b,image:'/horizon.jpg'},{title:'At home',image:'/villa.jpg'}]
 return model
}
