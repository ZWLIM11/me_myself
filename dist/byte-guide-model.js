(() => {
  const answers = [
    {match:/\b(ripple|football|soccer|passing|tactic)\b/i,text:'Ripple explores football passing decisions. Try moving a defender into a passing lane and see how the recommendations change.',label:'Explore Ripple',href:'/projects/ripple/'},
    {match:/\b(makan|jalan|food|restaurant|meal|trip|travel)\b/i,text:'Makan Mana helps you discover nearby food and plan trips. Try finding a meal stop and adding it to a day of your itinerary.',label:'Explore Makan Mana',href:'/projects/makan-mana/'},
    {match:/\b(interview|recruitview|recruit|nlp)\b/i,text:'RecruitView explores speech-to-text and language-based interview assessment. Open its project page to learn more or try the live app.',label:'Explore RecruitView',href:'/projects/interview/'},
    {match:/\b(photo|photos|photography|picture|pictures|gallery|camera)\b/i,text:'Photography is Ziwei’s space for moments outside the screen. The collection is still being prepared. When photos and notes are added, hover or tap “Read note” to see their stories.',label:'Visit photography',href:'#photography'},
    {match:/\b(resume|résumé|cv)\b/i,text:'The full résumé has not been added to the site. Contact Ziwei to request a copy.',label:'Contact Ziwei',href:'#contact'},
    {match:/\b(contact|email|gmail|hire|hiring|internship|collaborat\w*|jobstreet|reach)\b/i,text:'Ziwei welcomes meaningful collaborations and interesting projects. The Contact page has Gmail, JobStreet, GitHub, Instagram, and a copy-email button.',label:'Let’s connect',href:'#contact'},
    {match:/\b(about|ziwei|who|education|student|skills?|tools?|python|sql|learn|interests?)\b/i,text:'Lim Ziwei is a Data Science student at TAR UMT in Malaysia. His interests include building useful tools, football, photography, games, and exploring new places.',label:'Meet Ziwei',href:'#about'},
    {match:/\b(projects?|work|builds?|demo|apps?|challenge)\b/i,text:'Explore RecruitView, Ripple, Makan Mana and CY Uniform. Choose a cover to see the story behind each project and try it.',label:'Explore the projects',href:'#projects'},
    {match:/\b(home|start|beginning)\b/i,text:'Back to the introduction—a little curiosity is a good place to start.',label:'Go home',href:'#home'},
    {match:/\b(hi|hello|hey|byte|help)\b/i,text:'Hi, I’m Byte. I can help you explore Ziwei’s projects, interests, photography, and contact details. What catches your eye?',label:'Browse projects',href:'#projects'}
  ];
  window.getByteReply = input => {
    const text=String(input||'').trim().slice(0,300);
    if(/reading notes|notebook/i.test(text))return {text:'Open a book summary to add your reading status, a note, or a favourite quote. Notes stay in this browser.',label:'Open the Reading Room',href:'#books'};
    if(/choose.*book|book.*choose/i.test(text))return {text:'For a mystery, browse Sherlock Holmes. For social observation, try Jane Austen. For a fantasy journey, explore the Harry Potter collection. Use the search box or filters in the Reading Room.',label:'Open the Reading Room',href:'#books'};
    if(/choose.*game|game.*choose/i.test(text))return {text:'The Living Room has a game chooser. Choose who is playing, your mood and how much time you have to get a suggestion.',label:'Open the game chooser',href:'#living-room'};
    if(/living room|steam|gaming room|what rooms/i.test(text))return {text:'Choose the Reading Room for books, Board Games for tabletop games or the Gaming Room for Steam.',label:'Enter the living room',href:'#living-room'};
    if(/books?|mockingbird|harper lee|reading/i.test(text))return {text:'The reading room begins with To Kill a Mockingbird by Harper Lee. Open it for a spoiler-light summary about empathy, justice, and growing up.',label:'Open the reading room',href:'#books'};
    if(/explain.*cluster/i.test(text))return {text:'Clustering groups nearby points. Each step moves every centre to the average of its group and then reassigns points to the nearest centre. The summary reports how many points changed groups and how far the centres moved.',label:'Try the clustering experiment',href:'#playground'};
    if(/explain.*reaction/i.test(text))return {text:'Complete five rounds: start, wait for Go, then tap. Early taps do not count. The page shows each result, your average, and the best time. Device delays affect these numbers.',label:'Try the reaction challenge',href:'#playground'};
    if(/board.?games?|games shelf|monopoly|chess|liar|holsters|bang|fortune routes/i.test(text))return {text:'The shelf has five games: Monopoly Deal, The Liar’s Table, Arcane Chess, Hex & Holsters, and Fortune Routes. Select a box to open its game.',label:'Visit Board Games',href:'#board-games'};
    if(/playground|experiment|reaction|reflex|clustering/i.test(text))return {text:'Try grouping sample data or test your timing in the Playground. Each experiment has a reset control.',label:'Visit Playground',href:'#playground'};
    if(/beyond|badminton|volleyball|hobb(y|ies)|sports/i.test(text))return {text:'Beyond the Screen explores badminton, volleyball, football, photography, games, and new places.',label:'Go beyond the screen',href:'#beyond'};
    if(/\b(photos?|pictures?|photography)\b/i.test(text)&&/\b(travel|food)\b/i.test(text))return {...answers[3]};
    if(/\b(cy[ -]?uniforms?|uniforms?|workwear|aprons?)\b/i.test(text))return {text:'CY Uniform helps restaurant teams compare workwear, preview branding and request a quote.',label:'Explore CY Uniform',href:'/projects/cy-uniform/'};
    const result=answers.find(answer=>answer.match.test(text));
    return result?{text:result.text,label:result.label,href:result.href}:{text:'I’m a local portfolio guide, so I can only answer questions about this site. Try “Show me Ripple”, “What does Ziwei study?”, or “How can I contact him?”',label:'Explore projects',href:'#projects'};
  };
})();

