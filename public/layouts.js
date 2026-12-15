// The gallery, editor, live pages and standalone exports share this renderer.
export function professionalLayout(kind,parts){
 const {nav,intro,avatar,art,pictures,work,skills,education,career,highlights,services,contact}=parts
 const heading=`<div class="hero">${intro}</div>`
 const top=`<div class="proHead" id="about">${nav}`
 const end='</div>'
 const details=work+skills+career+education+highlights+contact
 switch(kind){
 case 'Form':return top+heading+art('villa')+end+services+details
 case 'Executive':return top+`<div class="proSplit">${heading}${avatar}</div>`+end+services+career+work+highlights+skills+education+contact
 case 'Petal':return top+`<div class="proSplit">${art('bloom')}${heading}</div>`+end+work+services+highlights+career+skills+education+contact
 case 'Press':return top+`<div class="byline">Portfolio <span>◆</span> Selected work</div>${heading}`+end+work+highlights+services+career+education+skills+contact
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
 ['Iris Lane','Art Director','Visual identities and digital campaigns for arts and culture.','Art direction,Motion,Branding','Plastic Forms','City sounds']
]
export function demoData(i){
 const [name,role,bio,skills,a,b,photo]=examples[i-9]
 const model={name,role,bio,skills:skills.split(','),photo:photo?'/'+photo+'.jpg':'',availability:'Available for work',email:name.split(' ')[0].toLowerCase()+'@example.com',degree:'',year:'',school:'',projects:[{title:a},{title:b}]}
 if(i===10||i===14)model.services=[{title:i===10?'Growth strategy':'Career planning'},{title:i===10?'Market analysis':'Interview preparation'}]
 if(i===18)model.publications=[{title:'Mapping access to opportunity',detail:'Urban Studies Review · 2025'},{title:'Transit networks and student mobility',detail:'Regional Planning Journal · 2024'}]
 if(i===13)model.projects=[{title:a,image:'/bloom.jpg'},{title:b,image:'/horizon.jpg'},{title:'At home',image:'/villa.jpg'}]
 return model
}
