'use strict';
// Writes charts/data.js: the sounds of each language of the vocal tract page, each with a word that has it.
// The sounds are not typed in. They are what text/pronounce.js makes of the words below and of those in gl04/demos.js.
// To add a language, or a sound, add everyday words here and run: node charts/build.cjs
const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),P=require('../text/pronounce.js'),D=require('../gl04/demos.js');
const WORDS={
  en:"cat bed sit see put blue law hot cup bird about day go my now boy yes yellow vision thin this shoe chair judge sing hello right very zoo think water near hair butter father dog button paper tea key pie spy sky stop",
  es:"casa perro pero niño gato agua dedo cada lluvia llave chico jefe luz mesa bueno zapato año sol tú leche fuego hueso amigo abuelo cinco tango un rojo ojo ciudad aire causa reina deuda hoy",
  fr:"eau peur peu lune roue vie blé mère patte âme mot port brun vin vent bon oiseau huit fille yeux chat jour agneau gare zéro rose je petit neuf vache table tête dent livre sœur parking jogging match",
  de:"Tag gut Kind Bett Haus Hose Sonne Mutter Vater Vogel schön Löffel über Hütte Käse sehen See Bier Buch ich Zeit Pferd Tschüss Deutsch neun mein singen Jahr rot Ring Garage Dschungel Mann Lampe Fisch Schule Wasser Bruder Apfel bitte Stadt Liebe Papier Musik Auto Telefon Mädchen Chor Uhr Tür Büro Herr Ökonom Hörsaal Beamter",
  el:"νερό γάλα χέρι χώρα θάλασσα δέντρο μπαμπάς ντομάτα γκολ κήπος κόσμος φως βιβλίο ζωή ήλιος γυναίκα τσάι τζάμι παιδί λάδι μήλο ψωμί σπίτι έλα ουρανός άγγελος νιάτα λιακάδα πόλη εγώ χρόνος άγχος",
  et:"maja kala lina tere ema isa õun õde öö töö üks küla süda pea käsi hea mets kass sõber šokolaad pank jalg hobune vesi fakt tütar džuudo pasta kapp auto päev loom Eesti hääl küünal leib aeg mõõk toit kui koer laev õepoeg Euroopa piim aitäh kõik käik kaotama",
  fi:"talo kala tuli yö työ käsi hyvä äiti joulu poika ruoka tie pää sinä minä kenkä kengät vesi hattu lehti lapsi farmi banaani gaala šakki džonkki metsä öljy pöytä sydän jalka hiiri suu puu aika eilen lahja geeni syy vihko kauppa uida sooda neuvo täynnä öisin insinööri hius",
  ja:"さくら ねこ いぬ みず やま うみ おちゃ しんぶん ふじさん つき ちず かぜ ひと にほん ぶた でんわ がっこう りんご わたし ゆき じしょ きって すし おと え へや ほん とけい しゃしん きゅう ひゃく ざぶとん ぱん ぎゅうにゅう おかあさん おにいさん",
  pt:"casa avó avô mesa bebê café vida livro lua sol tia dia chuva jogo filho manhã carro rato gato foca zero voz pão mão bem sim um bom maçã irmã mãe água queijo quente guerra cinema leite verde mau meu pai ouro azul boi viu fui põe mel dói história",
  it:"casa cane gatto pane vino sole luna mare fiore libro latte zio pizza cena gelato giorno sciarpa gnomo figlio acqua uomo ieri vento banca rosso rosa notte bene porta perché zebra faccia radio fuoco dente auto mai noi lei Europa lui poi",
  ar:"قلب كلب بيت باب يد ماء شمس قمر نار نور ليل خبز حب عين غرفة طين صوت ضوء ثوب ذهب زيت رجل سمك فيل جمل هو يوم وردة تين دار كبير بحر ظهر بنت",
  hi:"पल फल बल भालू तीन थाली दिल धन टमाटर ठंडा डर ढोल चाय छह जल झील कमल खाना गाय घर आम ईद उल्लू ऊन एक ऐनक ओस औरत नाम माँ बाण लाल रात बड़ा पढ़ना शहर सात हाथ यहाँ वन फ़ोन ज़मीन ख़बर ग़लत क़लम ज्ञान पाँच हँसी अंगूर रंग में नहीं हूँ मुँह लोगों हैं चौंतीस सिंचाई",
  id:"pipi besi bebek becak sore mobil bobot tolong buku gunung pukul titik kucing belum beras kepala pintu babat tabir kata dua dacing datang gigi gabus cakap jarum masuk nama nyaman ngengat nganga rabu kertas sabuk zat labu sudah hama fakta syarat wajah yakin akhir tulis tahu pantai sungai pisau pulau amboi sepoi maaf seorang keenam anak tidak makan minum rumah orang burung selamat air laut siap sebab",
  tl:"pinto pusa baboy bahay bata tubig tayo dalawa daan kamay kuya gabi gatas mata mangga nanay ngipin ngayon salita siya hangin hindi lolo lima relo araw walo wika yelo yaya tsaa tsinelas dyip dyaryo sombrero isda ilong ulan upo elepante eroplano oras okra asawa aklat kape telebisyon pinya reyna aliw sisiw apoy kahoy baduy giliw sabaw filipino vinta",
  moh:"ki' kítkit tékeni wísk kwéskwes énska áhsen kaná:ta kanákta kà:sere sakón:ne otsikhè:ta' kátshe' kenòn:we's tsyá:ta oyén:kwa tyohtyákta oyà:ta raksá:'a akwé:kon iah í:'i owí:ra owì:ra onón:ta onòn:ta ohkwá:ri ohné:ka otsì:tsa thó shé:kon nyá:wen ó:nen ówise ahsà:re takò:s ohwísta' sha'té:kon enkátyen rón:kwe ne tsi kúhkuh yú:ni",
  ru:"мама папа дом рыба сыр ты мы мир дети небо вода город год хлеб молоко мать пять брат зима зуб сад семь школа жена щека борщ чай цена язык ёлка юг лес лампа луна нос няня рука река река фото Африка кино кот гимн хор химия вино ваза люди этот мяч тётя песня жить бить фильм джип",
  pl:"kot dom mama tata ryba syn sen woda zupa żaba szafa ciocia dziadek dżem czas cena dzwon siedem zima źle pięć ręka mąż las łapa koń nie niebo ul ucho góra gość jajko kino gitara fala bank Bóg dach król chleb hak sąd język Chiny",
  tr:"kapı su göz gül kız ev at ot dağ çay cam şeker jandarma yol zeytin rüzgar kedi köpek lamba leylek mavi nehir renk para bebek deniz fil hava balık gece kitap Ankara iğne uğur sığır doğru değmek düğün öğle",
  kbd:"бадзэ сабэ пасэ напэ пӏалъэ дамэ фадэ шатэ ятӏэ джанэ бзаджэ кӏапсэ къалэ вакъэ кхъуафэ къуажэ лъакъуэ фыз фӏы псы псэ псалъэ шы щӏалэ мащӏэ хамэ хуабэ унэ гу гъатхэ гъуэгу гъэ хъуэхъу хъыджэбз хьэ ӏэ ӏуэху цы цӏэ дзэ чырбыш кино куэд кхъыӏэ гын псори си сысей бзу дыгъэ тхылъ махуэ мазэ вагъуэ нэху уэшх зауэ",
  hy:"մենք ջուր տուն դուռ թութ լեզու ծառ բարև քար արև հաց ձուկ նուռ ձի շուն մայր հայր սիրտ աչք ձեռք աստղ լուսին ձյուն գարուն մարդ ընկեր սեղան կատու գինի ժամ ֆիլմ լավ յոթ կյանք եղբայր երեխա աղջիկ ճանապարհ փող պանիր օր վարդ ծով չորս հինգ մեկ փիղ դպրոց ճաշ պապիկ խաղող ոսկի վկա քսան երբ ութ զանգ ռուս",
  trq:"páháj tàhàj kàhànj kwahàj tungwa tsin chi chrinj síj xi man nan nduj nga bin béj lakaj yakoh rakaj tanh ttanj kkanj kwej kkwej mmànj nnanj chunh cchuj chrun cchrùn bbé yyu llíj chuhba ahníj ahmij hyaàn kuhndih ahngaa tohlo che nnee nneè líi yoój yòoj retoo káchíin yúhunj nne nnè=nːe˩",
  arn:"pura füt'a füta chafon trafon machi mün'a müna tranga lhufu dañe sañwe lhushu rayen kagül' l'a lhud yud trawa pin pen karü korü elun elün wentru kürüf makuñ mawida mapu kura laf foro sañwe",
  din:"pǎal thǎaal tǎap cáaal kâaal ràal wàl bàaal dhâal dǎal jä̌l gàal lâal yál mâal nhyâaal nǎal nyǎaal ŋâaap ɣǎal tìik kìiir kï̀iir ròoor rö̀oor láŋ làaŋ lǎaaŋ cól cǒol còool róok kàl ajï̀th agö̀r wwɔ̈̀ɔt nhòm ɣòok ɣɛ̀ɛn léeel lë̂eel abɛ̀ɛɛr bɛ̈́ɛɛr pǎaat pä̌aat tɔ̀ɔɔŋ tɔ̈̌ɔɔŋ cɔ̈́ɔɔc cɔ̈̌ɔc à-mèl à-mêl wë́t kḯr wɛ̈́ɛɛr wɛ̈̂ɛɛr kwïn",
  mn:"бид баг бага абар ном хана монгол хүн морь тал таг татах тос тэр дотор алт найз зураг цагаан жил чоно пүүз кино кафе вагон сар шинэ хонь мянга хялбар сонин сургууль яс юү гэр ээж өр өөр ус уул ул ур ууль нар аав сайн нохой уйлах үйл тийм ирэх",
  gn:"tupa tupã óga oke okẽ mitã aguara jagua mbarakaja kuña ñande ndaha'i nde ñe'ẽ angu'a mborenguasu yvy petỹ jasy hasy che vaka avati kuarahy hetu juru kũ ĩ tĩ kasõ morotĩ poko ha'e hái mba'éichapa g̃uahẽ ág̃a karréta kuimba'e",
  yuw:"yaarop bot bööt bok bök obu ombu maa hagam yiip undip gungak ewek ngikngik göot eep eepi yamuk iyep hap mak amna oe eet tektek uyego morö pahuk inggouk yoi yaanhi non kruk dogu waga-no orin usak fö kundip yauk pauk",
  nv:"shimá łóóʼ tłʼízí tsé chʼil dibé dził jish hastiin gah mósí naadą́ą́ʼ tó ashkii atʼééd kǫ́ʼ yaʼ sis tsʼin tłʼoh kʼos gish béeso bilasáana dlǫ́ʼii zas ko hosh yá łeezh shash zhį́ ghąąʼ chidí awééʼ łį́į́ʼ hai akʼéí siláo tłah",
  ka:"დედა მამა ყავა წყალი ძაღლი კატა თევზი პური ფული ბავშვი გული ქალი ცა ჩიტი ჭამა ჯამი სახლი შვილი ჟოლო ხე ღამე ჰაერი ვაშლი ზღვა ლომი ნავი ტყე ორი რძე კაცი სამი",
  da:"hygge pige tidlig lidt bil fisk læse hele ser se vente æble hest penne gade mad kat kaffe barn arm takke lys nytte synge høne købe høns køn bønner smør ører gøre hus nu kunne hund sole bonde foto måle låne ost bukke hoppe år vor vores kål bade dag danse gå pande tale kone finger vand sol sjov hat jeg lille rød mor nat lang lærer havn vej hej tog navn øje tøj bog liv stiv her stor dør for mødte seng station dyr bur haven skærm mave over ligge nyde",
  hts:"hàdzà bàáwà 'áyàkó 'òlà 'òóbà 'ákwhákó 'úphúkwà 'ínthàwè 'áhù hátl'èbé'é nkhòlòkó pápàsà kwátlákó tlhákwákó tl'òdzò xhá'ànò kàxhà ché'áá qhákùù céléé púché tsìpìtí tcàtcà wèts'á'íkó ts'òkwànà dóngókó tc'ábákó yàmù'á nqánà nxá'à nxú'ù tác'è x'ò'ó q'òyé háq'ákó sémé mànàkó bà'àlákó tìítì séétá ntshàkó ts'ìfí khélá bòné píyè 'ítchààmè bòthánó tékó bámí bóókó kwétl'è ngàthá mbàlàtàkó bísòkò pákápá'á k'ùmí hàká ngwììlà gwàdìsó pólòk'ó póphò tákò thákà dásòkó gómàkó gààgá jólò tcékèé nyàmbògá ncùúmà hlèkàbé'é shíqhó qìkíí xáts'í láqò céléé p'á'ùù túbùúbù ngwììlàbé'é ng'wààkhá ng'ààmbì tshíbíí kw'àtá k'úpèkò ntchá ndzìíyèkó nthùlíbì'ì mphàlàmà'ókó khwátútàkó ndàgwèkó tcánjáhí shámò 'ìshé nkhòlòkó míncá",
  pjt:"paka pika puyu kapa kipaṟa kuka tjina tjuka tali tili kaṯaṉi iṯi kuṯuṯu maku muṯi ngalya ngula nyiku nyiiku aṉangu puṉu ila lipi maḻu kura liru rapa maṟu waku wangka waṉka wanka walytja puḻka tarka murpu minyma inma ngaṉngi tjaa mai pauṉi uḻa iriti puuṉu",
  kk:"ана әке ет он өнер ұл үн ын іс ит су тас дос бала көл күн газ гүл қыз ғалым жер шай сөз заң май нан таң лақ хат жиһан рет ой тау вагон фильм чек цирк пияз қар қыр тіл тұз түс ән той қол тес сен ас ұн үй сүт құс",
  quc:"si' chij k'isis ik chim k'ix tz'ï' b'ï' kï' snïk kïk' pïx sïb' nïm kuk sutz' tux ul chun suq k'üch xjüt üq tz'ünun süb' tüx che' ne' lej tem mes kej xpëq k'ëq këq' k'ël q'ëq këb' oj pop sotz' t'ot' xot lol ch'öj ch'ök tz'kön kxöb' chkop jöch' sak' xaq msat aq ka' mam äj kär xjäb' knäq' chäj chkäch ja ja' chaj tuj köj k'äx säq säqwäch wakäx ulew achi nab'e ixoq k'iche' yuj chïkop qatzij q'ij t'üq kajib' pö't sü't k'a'n ch'a'k xpa'ch mö's tikö'n rï'j",
  shi:"argaz tafukt aman afus imi ul anu abrid tigmmi aɣrum asif adrar iẓi izi aḍu iḍ aṭṭan taṣṣa ṣḍḍr aẓru taẓart ẓr gʷmr akʷr akkʷ aggʷrn qqim aqllal aqʷlil xʷlan ɣʷi ixf axxam aɣaras aɣɣu ijja ajdi acal uccn acku ḥḥ aḥanu aɛrab taɛɛamt aherkas ahhu tislit illa alln imma tammnt inna afrux iffus ssu assa azzr izzi iwis awal awwa ayyur ayt tyuga ikks kks tidi tiddi idda ibba tabburt taddart ddu agg aggur ak ttut tut iqqur uraɣ irra ṛṛbiɛ ṛbbi llah lḷah rgl ntl nkr tftkt tbdgt tkcf tɣfl tskr bkst sxf fk ks trkmt tndm",
  kl:"illu nuna aana ui uumaneq uuttut immaqa siku sila tuttu qimmeq qeeraasaq seeqqoq tooq putooruttoq arnaq aarlaat ersaq orsoq ivi aavoq uffarpoq piffissaq igaffik sigguk agguarpaa nerrivik tarrarsuut nerivik aaraa angut inngili tikeq utsuk ajoq juuli takuai agguaappai meeraq kaffi",
  haw:"aloha wai kai hale mahalo pua niho lani manu ʻāina kāne wahine honu mōʻī pō hoʻi lei ʻia mele pōhaku hōʻike wikiwiki kou aeʻō ao nui ē keu kū poi niu māua ʻowau",
  mi:"whare wai moana aroha kākā kai ngā rangi kuia pō pō tama wahine tūī manu iwi mōhio hau kōrero hoa rēwena ihu tū nui ika papa kete hae mei koutou māua poi ao Māori kōura āe",
  yo:"ọkọ ilé omi ẹja ìgbàgbọ́ pẹ̀lẹ́ ọjọ́ àdá igi kìnnìún ṣọ́ọ̀ṣì ejò fìlà ọ̀rẹ́ ìwé yàrá bàtà ẹ̀dá ajá oko adé orí iṣẹ́ sọ̀rọ̀ aṣọ inú ọmọ ẹyin ìyàwó ikún irun ẹran ẹ̀wà hóró labalábá ọ̀sán ìlú yẹn",
  sw:"kidogo jambo ng'ombe nyumba mtu paka chai shule samaki baba dada gari njia nzuri mbwa ndege ngoma thamani dhahabu ghali vita zawadi habari rafiki leo mama kuku tatu fisi wewe yeye choo moja simba hodi maji mvua kheri",
  xh:"icici ucango iqanda uxolo isiXhosa molo umntu inja ikati ubisi amanzi ihashe imoto itafile indlu ingca inqwelo ukutya utata umama ilanga inyama isitya usana intombi ihlathi indoda igama incwadi iqhude iphepha ithanga ikhaya idlala ityala inkosi intaba igqirha ixesha inxeba uchuku umgca intsimi itshomi umthi impala usapho ivila izulu ijezi umqa ibhasi ingqele ipapa ingxelo intloko inkcazo imvula inkqubo ilori idyasi intshontsho gxotha intyatyambo",
  th:"มา ม้า หมา ข้าว ปลา บ้าน พ่อ แม่ ไทย ดี ตา นก น้ำ งู กา ไก่ ขา คน จาน ช้าง เสือ หัว ฟัน ฝน ลม รถ วัว ยา ยักษ์ อา เธอ เด็ก โต๊ะ เกาะ หู มือ เปิด เมีย เนื้อ สบู่ ผม ผึ้ง กิน คุณ กบ โต เลข และ เงิน",
  vi:"ba bà má mạ mả mã đi ta thu cha chị da gà ngà nhà không khi là nam năm mẹ hôm nay cơm cá phố về xe hoa oan ăn đẹp mát mạt học sách bánh kênh kinh thích ếch ông ong ung tư từ thơm tâm lớp tem to tô tu xoong xẻng bia mưa mua biên người uống mới mây tay tai áo sau sâu chịu hiểu rượu bưu núi môi nói gửi bơi kêu kéo mắt một bút việt nước quốc sức sắp tập yêu",
  ko:"달 탈 딸 밥 빵 파 가다 까치 칼 사람 쌀 자다 짜다 차 하늘 나무 물 말 라면 강 눈 비 게 개 코 무 그림 어머니 우유 여자 야구 요리 예 왕 원 위 의자 돼지 귀 시간 전화 아버지 옷 향기 아저씨",
  qu:"wasi qiru qincha mama tayta chakra llama q'uñi qucha qhari quri p'unchay punku phuyu tanta thanta t'anta kay khipu k'aspi chay chhulla ch'uspi runa sara ñawi luna hatun hanaq sunqu warmi yaku iskay mayu simi allqu wawa rit'i qam niña kimsa huq ñan pacha rumi mikhuy",
  zh:"bā pà mā fàn dà tā nǐ lái gē kàn hē jī qī xī zhī chī shī rì zì cì sì ér yú wǒ yuè lǜ gǒu hǎo hēi bái wǔ xué shuǐ liù jiǔ yī yě yào yīn yīng yún yòng zhōng rén fēng wáng guā guāng huài māma"
};
// The page's own list of languages, with the dictionary each one loads.
const app=fs.readFileSync(path.join(root,'gl04/app.js'),'utf8'),from=app.indexOf('const languages={'),to=app.indexOf('\n};',from);
const languages=new Function('Pronounce',app.slice(from,to)+'\n};return languages')(P);
function chart(lang){
  const {file,look}=languages[lang],words=file&&require(path.join(root,'gl04',file.replace(/\?.*/,''))),found={v:new Map(),g:new Map(),c:new Map(),t:new Map()};
  const starts=new Set(),own=[...D[lang].map(([w,,,ipa])=>[w,ipa]),...WORDS[lang].split(' ').map(w=>w.split('='))]; // A word can carry its IPA, where its spelling has two readings.
  own.forEach(([word,ipa],n)=>{
    ipa??=look(word,words).map(x=>x.ipa??x)[0];if(!ipa)throw Error(lang+': no reading of '+word);
    const list=P.read(ipa,lang),text=P.write(list);
    // The better example has the sound first in the word, or its vowel under stress, and is short.
    const note=(kind,sound,cost)=>{const was=found[kind].get(sound),c=cost+list.length+n/1000;if(!was||c<was.c)found[kind].set(sound,{c,word,text})};
    list.forEach((y,k)=>{
      y.onset.forEach((s,i)=>{starts.add(s);note('c',s,k||i?1.5:0)});y.coda.forEach(s=>s.endsWith('ˀ')||note('c',s,1.6));
      const long=y.over||y.long===2?'ːː':y.long?'ː':'',weak=k&&!y.stress?1:0;
      if(y.nucleus.length===1)note('v',y.nucleus[0]+long,weak);else note('g',y.nucleus.join(' ')+long,weak);
      if(y.tone!==undefined&&y.tone!==null)note('t',Array.isArray(y.tone)?y.tone.map((l,i)=>l+(y.creak===i+1?'ˀ':'')).join(''):String(y.tone),k+(lang==='yo'||lang==='nv'?0:y.coda.length/2));
    });
  });
  return Object.fromEntries(Object.entries(found).map(([k,m])=>[k,[...m].map(([s,{word,text}])=>k==='c'&&!starts.has(s)?[s,word,text,1]:[s,word,text]).sort((a,b)=>a[0]<b[0]?-1:1)]));
}
const make=()=>`// The sounds that text/pronounce.js gives in each language, and a word with each: v vowels, g gliding vowels, c consonants, t tones.
// A 1 after the word marks a consonant that only ends syllables.
// Written by charts/build.cjs.
const LanguageSounds={\n${Object.keys(WORDS).map(k=>k+':{name:'+JSON.stringify(languages[k].name)+','+Object.entries(chart(k)).map(([t,l])=>t+':'+JSON.stringify(l)).join(',\n ')+'}').join(',\n')}\n};\nif(typeof module!=='undefined')module.exports=LanguageSounds;\n`;
module.exports={WORDS,chart,make};
if(require.main===module){fs.writeFileSync(__dirname+'/data.js',make());const S=require('./data.js');for(const k in S)console.log(k,Object.entries(S[k]).filter(([,x])=>Array.isArray(x)).map(([t,l])=>t+l.length+' '+l.map(x=>x[0].replace(' ','')).join(' ')).join(' | '))}
