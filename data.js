const PERS_DEFENSIVE = 0, PERS_BALANCED = 1, PERS_AGGRESSIVE = 2;
const POP_SMALL = 0, POP_MEDIUM = 1, POP_LARGE = 2;
const STANCE_BALANCED = 0, STANCE_DEFENSE = 1, STANCE_ATTACK = 2;
const POLICY_BALANCED = 0, POLICY_WAR_TAX = 1, POLICY_WELFARE = 2;
const ROLE_FRONT = 0, ROLE_ADMIN = 1;

const GENERAL_NAMES = [
  "Tran Hung","Le Bach","Nguyen Quang","Vo Thanh",
  "Hoang Minh","Pham Duc","Dang Khoi","Bui Nam",
  "Trinh Long","Doan Son","Ngo Viet","Ly Thien",
  "Vuong Kiet","Duong Tuyen","Cao Thang","Ha Vu"
];

const TRAIT_NAMES = ["Thu Thep", "Dot Kich", "Kinh Te Chien", "Trung Nghia"];
const PERS_NAMES = ["Thu", "Can", "Chien"];
const TIER_NAMES = ["It", "Trung binh", "Nhieu"];
const TIER_RANGES = ["It (< 30M)", "Trung binh (30M-150M)", "Nhieu (> 150M)"];
const POLICY_NAMES = ["Can Bang", "Thue Chien", "An Sinh"];

const WORLD_NATION_SEED = [
  // Dan nhieu (>150M)
  {name:"An Do",tag:"Dan ~1.43B | Dan dong & cong nghe phat trien manh",p:1,pop:1430000000,gdp:1850000,mil:2900000,nuke:170000},
  {name:"Trung Quoc",tag:"Dan ~1.41B | Cong xuong toan cau & quan luc quy mo lon",p:2,pop:1410000000,gdp:2450000,mil:3700000,nuke:420000},
  {name:"My",tag:"Dan ~335M | Sieu cuong toan cau, hieu chien & hat nhan cuc manh",p:2,pop:335000000,gdp:2400000,mil:3600000,nuke:480000},
  {name:"Indonesia",tag:"Dan ~278M | Quoc dao dong dan, phong thu vung bien",p:0,pop:278000000,gdp:1180000,mil:1100000,nuke:0},
  {name:"Pakistan",tag:"Dan ~240M | Luc luong dong dao & co nang luc hat nhan",p:2,pop:240000000,gdp:740000,mil:1450000,nuke:165000},
  {name:"Nigeria",tag:"Dan ~224M | Dan so lon nhat Tay Phi, tiem nang & bien dong",p:0,pop:224000000,gdp:790000,mil:750000,nuke:0},
  {name:"Brazil",tag:"Dan ~215M | Cuong quoc Nam My, tai nguyen & kinh te lon",p:1,pop:215000000,gdp:1420000,mil:1300000,nuke:0},
  {name:"Bangladesh",tag:"Dan ~173M | Mat do dan cao, kinh te lao dong & san xuat",p:0,pop:173000000,gdp:680000,mil:550000,nuke:0},
  {name:"Nga",tag:"Dan ~162M | Kho hat nhan lon, hieu chien, de bi hoi dong",p:2,pop:162000000,gdp:1450000,mil:3050000,nuke:460000},
  // Dan trung (30M-150M)
  {name:"Mexico",tag:"Dan ~129M | Kinh te cong nghiep & thuong mai khu vuc",p:1,pop:129000000,gdp:1250000,mil:900000,nuke:0},
  {name:"Ethiopia",tag:"Dan ~126M | Dan dong vung Sung Phi, phong thu noi dia",p:0,pop:126000000,gdp:540000,mil:650000,nuke:0},
  {name:"Nhat Ban",tag:"Dan ~124M | Tri tue & cong nghe cao, kinh te manh",p:0,pop:124000000,gdp:1450000,mil:1650000,nuke:30000},
  {name:"Philippines",tag:"Dan ~117M | Quoc dao dong nam A, phong thu hang hai",p:0,pop:117000000,gdp:820000,mil:580000,nuke:0},
  {name:"Ai Cap",tag:"Dan ~112M | Dia trung hai & kenh dao chien luoc",p:1,pop:112000000,gdp:860000,mil:1400000,nuke:0},
  {name:"CHDC Congo",tag:"Dan ~102M | Tai nguyen lon tai Trung Phi",p:0,pop:102000000,gdp:460000,mil:450000,nuke:0},
  {name:"Viet Nam",tag:"Dan ~100M | Phong thu kien cuong & ngoai giao linh hoat",p:0,pop:100000000,gdp:880000,mil:1550000,nuke:15000},
  {name:"Iran",tag:"Dan ~89M | Ten lua & xung dot khu vuc Trung Dong",p:2,pop:89000000,gdp:780000,mil:1500000,nuke:95000},
  {name:"Tho Nhi Ky",tag:"Dan ~86M | Cau noi Au-A & quan luc manh me",p:2,pop:86000000,gdp:1060000,mil:1750000,nuke:0},
  {name:"Duc",tag:"Dan ~84M | Dau tau cong nghiep & nha may manh",p:1,pop:84000000,gdp:1400000,mil:1500000,nuke:35000},
  {name:"Thai Lan",tag:"Dan ~71M | Trung tam giao thuong & phong thu khu vuc",p:0,pop:71000000,gdp:840000,mil:850000,nuke:0},
  {name:"Anh",tag:"Dan ~68M | Hai quan, tai chinh & rande hat nhan",p:1,pop:68000000,gdp:1320000,mil:1350000,nuke:225000},
  {name:"Phap",tag:"Dan ~68M | Cong nghiep quoc phong & kho hat nhan doc lap",p:1,pop:68000000,gdp:1280000,mil:1400000,nuke:290000},
  {name:"Tanzania",tag:"Dan ~67M | On dinh Dong Phi & phat trien dan so",p:0,pop:67000000,gdp:440000,mil:350000,nuke:0},
  {name:"Nam Phi",tag:"Dan ~61M | Kinh te & luc luong dau tau mien Nam Phi",p:1,pop:61000000,gdp:810000,mil:680000,nuke:0},
  {name:"Y",tag:"Dan ~59M | Kinh te Dia Trung Hai & cong nghiep nhe",p:1,pop:59000000,gdp:1120000,mil:1100000,nuke:0},
  {name:"Kenya",tag:"Dan ~55M | Trung tam kinh te Dong Phi",p:0,pop:55000000,gdp:490000,mil:400000,nuke:0},
  {name:"Myanmar",tag:"Dan ~54M | Dia hinh doi nui & xung dot noi bo",p:2,pop:54000000,gdp:450000,mil:720000,nuke:0},
  {name:"Colombia",tag:"Dan ~52M | Kinh te Nam My & an ninh lanh tho",p:1,pop:52000000,gdp:770000,mil:780000,nuke:0},
  {name:"Han Quoc",tag:"Dan ~51.7M | Cong nghiep & nghia vu quan su",p:1,pop:51700000,gdp:920000,mil:1450000,nuke:45000},
  {name:"Sudan",tag:"Dan ~48M | Bien dong khu vuc & xung dot lanh tho",p:2,pop:48000000,gdp:390000,mil:600000,nuke:0},
  {name:"Tay Ban Nha",tag:"Dan ~48M | Kinh te & hang hai Tay Au",p:1,pop:48000000,gdp:980000,mil:950000,nuke:0},
  {name:"Argentina",tag:"Dan ~46.5M | Nong nghiep & tai nguyen Nam My",p:1,pop:46500000,gdp:760000,mil:700000,nuke:0},
  {name:"Algeria",tag:"Dan ~45.6M | Nang luong Bac Phi & phong thu lanh tho",p:0,pop:45600000,gdp:740000,mil:980000,nuke:0},
  {name:"Iraq",tag:"Dan ~45.5M | Dau mo Trung Dong & tai thiet quoc gia",p:2,pop:45500000,gdp:690000,mil:880000,nuke:0},
  {name:"Afghanistan",tag:"Dan ~42M | Dia hinh hiem tro & phong thu lau ben",p:0,pop:42000000,gdp:320000,mil:520000,nuke:0},
  {name:"Canada",tag:"Dan ~40M | Lanh tho rong lon, kinh te & ngoai giao",p:0,pop:40000000,gdp:1160000,mil:820000,nuke:0},
  {name:"Maroc",tag:"Dan ~37.8M | Vi tri chien luoc eo bien & Bac Phi",p:0,pop:37800000,gdp:640000,mil:660000,nuke:0},
  {name:"Ba Lan",tag:"Dan ~37.7M | Can bang kinh te & luc luong",p:1,pop:37700000,gdp:720000,mil:1100000,nuke:20000},
  {name:"Uc",tag:"Dan ~37M | Kinh te & phong thu chien luoc Dong Au",p:0,pop:37000000,gdp:680000,mil:1850000,nuke:0},
  {name:"A Rap Xe Ut",tag:"Dan ~36.9M | Nang luong & quoc phong Trung Dong",p:2,pop:36900000,gdp:1050000,mil:1380000,nuke:0},
  {name:"Angola",tag:"Dan ~36.7M | Tai nguyen dau mo mien Nam Phi",p:2,pop:36700000,gdp:510000,mil:500000,nuke:0},
  {name:"Uzbekistan",tag:"Dan ~36M | Trung tam Trung A & dan so tre",p:0,pop:36000000,gdp:530000,mil:550000,nuke:0},
  {name:"Yemen",tag:"Dan ~34.4M | Eo bien chien luoc & xung dot keo dai",p:2,pop:34400000,gdp:340000,mil:480000,nuke:0},
  {name:"Malaysia",tag:"Dan ~34.3M | Kinh te dien tu & eo bien Malacca",p:1,pop:34300000,gdp:790000,mil:620000,nuke:0},
  {name:"Peru",tag:"Dan ~34.3M | Khoang san & kinh te Thai Binh Duong",p:1,pop:34300000,gdp:670000,mil:540000,nuke:0},
  {name:"Ghana",tag:"Dan ~34.1M | On dinh Tay Phi & tai nguyen",p:1,pop:34100000,gdp:460000,mil:340000,nuke:0},
  {name:"Mozambique",tag:"Dan ~33.9M | Bo bien An Do Duong & tai nguyen",p:0,pop:33900000,gdp:360000,mil:300000,nuke:0},
  {name:"Nepal",tag:"Dan ~30.8M | Vung nui Himalaya & phong thu tu nhien",p:0,pop:30800000,gdp:380000,mil:360000,nuke:0},
  {name:"Madagascar",tag:"Dan ~30.3M | Dao lon An Do Duong",p:0,pop:30300000,gdp:350000,mil:280000,nuke:0},
  // Dan it (<30M)
  {name:"Bo Bien Nga",tag:"Dan ~28.9M | Nong san & kinh te Tay Phi",p:1,pop:28900000,gdp:480000,mil:380000,nuke:0},
  {name:"Cameroon",tag:"Dan ~28.6M | Giao thoa Trung & Tay Phi",p:1,pop:28600000,gdp:430000,mil:350000,nuke:0},
  {name:"Niger",tag:"Dan ~27.2M | Sahel & tai nguyen khoang san",p:0,pop:27200000,gdp:310000,mil:250000,nuke:0},
  {name:"Australia",tag:"Dan ~26.6M | Chau luc & kinh te Thai Binh Duong",p:1,pop:26600000,gdp:1220000,mil:880000,nuke:0},
  {name:"Trieu Tien",tag:"Dan ~26.2M | Quan su hoa cuc do & hat nhan",p:2,pop:26200000,gdp:420000,mil:1450000,nuke:160000},
  {name:"Dai Loan",tag:"Dan ~23.9M | Ban dan cong nghe cao & phong thu dao",p:0,pop:23900000,gdp:960000,mil:1120000,nuke:0},
  {name:"Burkina Faso",tag:"Dan ~23.3M | Tay Phi & bien dong an ninh",p:2,pop:23300000,gdp:330000,mil:270000,nuke:0},
  {name:"Mali",tag:"Dan ~23.3M | Vung Sahel & tai nguyen",p:2,pop:23300000,gdp:340000,mil:290000,nuke:0},
  {name:"Syria",tag:"Dan ~23.2M | Trung Dong & chien su lau nam",p:2,pop:23200000,gdp:360000,mil:580000,nuke:0},
  {name:"Sri Lanka",tag:"Dan ~21.9M | Dao quoc An Do Duong",p:0,pop:21900000,gdp:470000,mil:320000,nuke:0},
  {name:"Malawi",tag:"Dan ~20.9M | Dong Nam Phi & nong nghiep",p:0,pop:20900000,gdp:290000,mil:200000,nuke:0},
  {name:"Zambia",tag:"Dan ~20.6M | Khoang san dong & mien Nam Phi",p:0,pop:20600000,gdp:370000,mil:260000,nuke:0},
  {name:"Kazakhstan",tag:"Dan ~19.8M | Kinh te & tai nguyen lon nhat Trung A",p:1,pop:19800000,gdp:680000,mil:640000,nuke:0},
  {name:"Chile",tag:"Dan ~19.6M | Kinh te on dinh & bo bien Nam My",p:1,pop:19600000,gdp:720000,mil:560000,nuke:0},
  {name:"Somalia",tag:"Dan ~18.4M | Bo bien Sung Phi & bien dong cao",p:2,pop:18400000,gdp:250000,mil:260000,nuke:0},
  {name:"Chad",tag:"Dan ~18.3M | Trung Phi & quan su vung ho Chad",p:2,pop:18300000,gdp:310000,mil:330000,nuke:0},
  {name:"Ecuador",tag:"Dan ~18.2M | Day Andes & Thai Binh Duong",p:0,pop:18200000,gdp:520000,mil:350000,nuke:0},
  {name:"Senegal",tag:"Dan ~18.2M | Cua ngo Tay Phi",p:0,pop:18200000,gdp:410000,mil:280000,nuke:0},
  {name:"Guatemala",tag:"Dan ~18.1M | Trung My & kinh te khu vuc",p:1,pop:18100000,gdp:480000,mil:310000,nuke:0},
  {name:"Ha Lan",tag:"Dan ~17.9M | Cang bien & thuong mai hang dau Chau Au",p:1,pop:17900000,gdp:1140000,mil:720000,nuke:0},
  {name:"Campuchia",tag:"Dan ~17.0M | Lang gieng Dong Nam A",p:0,pop:17000000,gdp:420000,mil:380000,nuke:0},
  {name:"Zimbabwe",tag:"Dan ~16.7M | Mien Nam Phi & tai nguyen",p:0,pop:16700000,gdp:340000,mil:290000,nuke:0},
  {name:"Guinea",tag:"Dan ~14.2M | Tay Phi & quang boxit",p:1,pop:14200000,gdp:320000,mil:250000,nuke:0},
  {name:"Rwanda",tag:"Dan ~14.1M | Dong Phi & cai cach nhanh",p:0,pop:14100000,gdp:330000,mil:240000,nuke:0},
  {name:"Benin",tag:"Dan ~13.7M | Tay Phi & cang Porto-Novo",p:0,pop:13700000,gdp:310000,mil:200000,nuke:0},
  {name:"Burundi",tag:"Dan ~13.2M | Ho Lon Dong Phi",p:0,pop:13200000,gdp:220000,mil:190000,nuke:0},
  {name:"Tunisia",tag:"Dan ~12.5M | Bac Phi & Dia Trung Hai",p:0,pop:12500000,gdp:460000,mil:330000,nuke:0},
  {name:"Bolivia",tag:"Dan ~12.4M | Cao nguyen Andes & lithium",p:1,pop:12400000,gdp:440000,mil:310000,nuke:0},
  {name:"Bi",tag:"Dan ~11.7M | Trung tam Tay Au & ha tang",p:1,pop:11700000,gdp:920000,mil:520000,nuke:0},
  {name:"Haiti",tag:"Dan ~11.7M | Caribe & nhieu thach thuc noi bo",p:0,pop:11700000,gdp:270000,mil:150000,nuke:0},
  {name:"Cong hoa Dominica",tag:"Dan ~11.3M | Kinh te & du lich Caribe",p:1,pop:11300000,gdp:560000,mil:340000,nuke:0},
  {name:"Jordan",tag:"Dan ~11.3M | Trung Dong & ngoai giao vung",p:0,pop:11300000,gdp:450000,mil:440000,nuke:0},
  {name:"Cuba",tag:"Dan ~11.2M | Dao quoc Caribe & phong thu",p:0,pop:11200000,gdp:470000,mil:550000,nuke:0},
  {name:"Nam Sudan",tag:"Dan ~11.1M | Quoc gia non tre Dong Phi",p:2,pop:11100000,gdp:230000,mil:280000,nuke:0},
  {name:"Thuy Dien",tag:"Dan ~10.6M | Bac Au, cong nghiep & quoc phong",p:0,pop:10600000,gdp:960000,mil:680000,nuke:0},
  {name:"Honduras",tag:"Dan ~10.6M | Trung My",p:1,pop:10600000,gdp:380000,mil:240000,nuke:0},
  {name:"Sec",tag:"Dan ~10.5M | Trung Au & cong nghiep",p:1,pop:10500000,gdp:740000,mil:480000,nuke:0},
  {name:"Azerbaijan",tag:"Dan ~10.4M | Capcas & nang luong",p:2,pop:10400000,gdp:540000,mil:570000,nuke:0},
  {name:"Hy Lap",tag:"Dan ~10.3M | Hang hai & Dia Trung Hai",p:0,pop:10300000,gdp:690000,mil:660000,nuke:0},
  {name:"Papua New Guinea",tag:"Dan ~10.3M | Thai Binh Duong & tai nguyen",p:0,pop:10300000,gdp:360000,mil:210000,nuke:0},
  {name:"Bo Dao Nha",tag:"Dan ~10.2M | Tay Nam Au & dai duong",p:1,pop:10200000,gdp:680000,mil:450000,nuke:0},
  {name:"Hungary",tag:"Dan ~10.1M | Trung Au",p:1,pop:10100000,gdp:640000,mil:420000,nuke:0},
  {name:"Tajikistan",tag:"Dan ~10.1M | Nui cao Trung A",p:0,pop:10100000,gdp:280000,mil:220000,nuke:0},
  {name:"Israel",tag:"Dan ~9.8M | Phong thu cao, xung dot lien tuc",p:0,pop:9800000,gdp:940000,mil:1320000,nuke:140000},
  {name:"Belarus",tag:"Dan ~9.5M | Dong Au & cong nghiep",p:0,pop:9500000,gdp:510000,mil:540000,nuke:0},
  {name:"UAE",tag:"Dan ~9.5M | Kinh te, tai chinh & ha tang Vung Vinh",p:1,pop:9500000,gdp:1080000,mil:760000,nuke:0},
  {name:"Ao",tag:"Dan ~9.0M | Trung Au & an sinh",p:0,pop:9000000,gdp:880000,mil:400000,nuke:0},
  {name:"Togo",tag:"Dan ~9.0M | Tay Phi",p:0,pop:9000000,gdp:260000,mil:170000,nuke:0},
  {name:"Thuy Si",tag:"Dan ~8.8M | Trung lap, tai chinh & phong thu nui",p:0,pop:8800000,gdp:1240000,mil:780000,nuke:0},
  {name:"Sierra Leone",tag:"Dan ~8.8M | Tay Phi",p:0,pop:8800000,gdp:240000,mil:160000,nuke:0},
  {name:"Laos",tag:"Dan ~7.6M | Noi dia Dong Nam A",p:0,pop:7600000,gdp:320000,mil:250000,nuke:0},
  {name:"Kyrgyzstan",tag:"Dan ~7.0M | Trung A",p:0,pop:7000000,gdp:270000,mil:200000,nuke:0},
  {name:"Nicaragua",tag:"Dan ~7.0M | Trung My",p:0,pop:7000000,gdp:300000,mil:210000,nuke:0},
  {name:"Libya",tag:"Dan ~6.9M | Bac Phi & dau mo",p:2,pop:6900000,gdp:480000,mil:420000,nuke:0},
  {name:"Paraguay",tag:"Dan ~6.9M | Nam My",p:1,pop:6900000,gdp:430000,mil:230000,nuke:0},
  {name:"Bulgaria",tag:"Dan ~6.7M | Dong Nam Au",p:1,pop:6700000,gdp:550000,mil:360000,nuke:0},
  {name:"Serbia",tag:"Dan ~6.6M | Balkan",p:1,pop:6600000,gdp:520000,mil:410000,nuke:0},
  {name:"Turkmenistan",tag:"Dan ~6.5M | Khi dot Trung A",p:0,pop:6500000,gdp:460000,mil:340000,nuke:0},
  {name:"El Salvador",tag:"Dan ~6.3M | Trung My",p:2,pop:6300000,gdp:380000,mil:210000,nuke:0},
  {name:"Singapore",tag:"Dan ~6.0M | Trung tam hang hai & kinh te",p:0,pop:6000000,gdp:1020000,mil:620000,nuke:0},
  {name:"Dan Mach",tag:"Dan ~5.9M | Bac Au & hang hai",p:1,pop:5900000,gdp:890000,mil:440000,nuke:0},
  {name:"Phan Lan",tag:"Dan ~5.6M | Bac Au & phong thu lanh tho",p:0,pop:5600000,gdp:780000,mil:580000,nuke:0},
  {name:"Na Uy",tag:"Dan ~5.5M | Bac Au & nang luong bien",p:0,pop:5500000,gdp:1040000,mil:520000,nuke:0},
  {name:"Liban",tag:"Dan ~5.5M | Dong Dia Trung Hai",p:0,pop:5500000,gdp:310000,mil:270000,nuke:0},
  {name:"Slovakia",tag:"Dan ~5.4M | Trung Au",p:1,pop:5400000,gdp:580000,mil:300000,nuke:0},
  {name:"Ireland",tag:"Dan ~5.3M | Tay Au & cong nghe",p:0,pop:5300000,gdp:950000,mil:280000,nuke:0},
  {name:"Croatia",tag:"Dan ~3.9M | Adriatic & Balkan",p:1,pop:3900000,gdp:510000,mil:290000,nuke:0},
  {name:"Gruzia",tag:"Dan ~3.7M | Capcas",p:0,pop:3700000,gdp:360000,mil:260000,nuke:0},
  {name:"Mong Co",tag:"Dan ~3.4M | Thao nguyen rong lon",p:1,pop:3400000,gdp:320000,mil:220000,nuke:0},
  {name:"Uruguay",tag:"Dan ~3.4M | Nam My",p:1,pop:3400000,gdp:520000,mil:250000,nuke:0},
  {name:"Bosnia",tag:"Dan ~3.2M | Balkan",p:0,pop:3200000,gdp:340000,mil:200000,nuke:0},
  {name:"Moldova",tag:"Dan ~2.5M | Dong Au",p:0,pop:2500000,gdp:290000,mil:160000,nuke:0},
  {name:"Slovenia",tag:"Dan ~2.1M | Alps & Adriatic",p:0,pop:2100000,gdp:500000,mil:220000,nuke:0},
  {name:"Latvia",tag:"Dan ~1.8M | Vung Baltic",p:0,pop:1800000,gdp:410000,mil:190000,nuke:0},
  {name:"Bac Macedonia",tag:"Dan ~1.8M | Balkan",p:0,pop:1800000,gdp:280000,mil:150000,nuke:0},
  {name:"Estonia",tag:"Dan ~1.36M | Baltic & chuyen doi so",p:0,pop:1360000,gdp:390000,mil:180000,nuke:0},
  {name:"Sip",tag:"Dan ~1.26M | Dia Trung Hai",p:0,pop:1260000,gdp:360000,mil:160000,nuke:0},
  {name:"Djibouti",tag:"Dan ~1.14M | Eo bien Bab-el-Mandeb",p:0,pop:1140000,gdp:210000,mil:140000,nuke:0},
  {name:"Luxembourg",tag:"Dan ~0.66M | Tai chinh Tay Au",p:0,pop:660000,gdp:760000,mil:120000,nuke:0},
  {name:"Montenegro",tag:"Dan ~0.62M | Adriatic",p:1,pop:620000,gdp:240000,mil:110000,nuke:0},
  {name:"Malta",tag:"Dan ~0.53M | Dao quoc Dia Trung Hai",p:0,pop:530000,gdp:290000,mil:100000,nuke:0},
  {name:"Iceland",tag:"Dan ~0.39M | Bac Dai Tay Duong & dia nhiet",p:0,pop:390000,gdp:380000,mil:80000,nuke:0}
];

const ACH_DEFS = [
  {id:"step_10",title:"Buoc chan dau tien",desc:"Song sot toi Nam 10 trong mot van Endless",tier:0},
  {id:"first_rec",title:"Dau an ban do",desc:"Thiet lap hoac pha ki luc dau tien tren bang 3x3",tier:0},
  {id:"rescue_1",title:"Ban tay cuu nguy",desc:"Dung thanh cong it nhat 1 lan nut chong sup do",tier:0},
  {id:"war_1",title:"Khoi lua tien tuyen",desc:"Tham gia va song sot qua it nhat 1 cuoc chien",tier:0},
  {id:"ruin_100",title:"Kiet que den tan cung",desc:"Sup do khi Do xuong cap dat 100%",tier:0},
  {id:"broke_0",title:"Kho can ngan kho",desc:"Sup do khi GDP am va Quan luc <= 0",tier:0},
  {id:"step_25",title:"Tru cot quoc gia",desc:"Song sot toi Nam 25 trong mot van Endless",tier:1},
  {id:"map_9_9",title:"Phu kin ban do",desc:"Co ki luc (> 0 nam) o du ca 9/9 o bang 3x3",tier:1},
  {id:"gdp_flip",title:"Dao chieu ngan sach",desc:"Keo GDP tu am ve duong trong cung mot van",tier:1},
  {id:"gdp_15",title:"Kinh te vung chai",desc:"Giu GDP duong lien tuc trong 15 nam",tier:1},
  {id:"war_rec",title:"Mui ten khong lui",desc:"Pha ki luc cua mot o phong cach Chien",tier:1},
  {id:"low_25",title:"Dan it ganh nang",desc:"Dat moc >= 25 nam o hang muc Dan It (< 30M)",tier:1},
  {id:"step_50",title:"De che ben bi",desc:"Song sot toi Nam 50 trong mot van Endless",tier:2},
  {id:"nuke_10",title:"Ran de hat nhan",desc:"Giu kho hat nhan >= 200K va tru qua 10 nam",tier:2},
  {id:"nuke_5y",title:"Don hat nhan hai luoi",desc:"Dung hat nhan tang cao & song them >= 5 nam",tier:2},
  {id:"war_30",title:"Bao lua da mat tran",desc:"Toi Nam 30 o phong cach Chien va Quan luc > 0",tier:2},
  {id:"ruin_80",title:"Di tren day",desc:"Qua nam moi khi Do xuong cap >= 80%",tier:2},
  {id:"res_10y",title:"Hoi sinh sat vach",desc:"Cuu nguy luc sat nguong sup do & song them >= 10 nam",tier:2},
  {id:"peace_30",title:"Hoa binh thuan khiet",desc:"Toi Nam 30 ma khong dung hat nhan lan nao",tier:2},
  {id:"high_35",title:"Bien nguoi cuon cuon",desc:"Dat moc >= 35 nam o hang muc Dan Nhieu (> 150M)",tier:3},
  {id:"surv_250",title:"The ki sinh ton",desc:"Song sot tren 250 nam trong mot van Endless",tier:3},
  {id:"ruin90_40",title:"Nghich ly dong tro tan",desc:"Song them 40 nam ke tu lan dau Do xuong cap >= 90%",tier:3},
  {id:"war_75",title:"Thong tri chien truong",desc:"Giu Hieu chien & song 75+ nam lien tuc (chong doi tt)",tier:3},
  {id:"myth_100",title:"Nghich canh huyen thoai",desc:"GDP >= 500M, song >= 100 nam, Dan hien tai > Dan dau",tier:4},
  {id:"myth_500",title:"Thien nien ki truong ton",desc:"Song sot >= 500 nam trong mot van Endless",tier:4},
  {id:"myth_pop1b",title:"Dai duong ty dan",desc:"Dat Dan so >= 1.0B trong mot van",tier:4},
  {id:"myth_gdp1b",title:"Sieu cuong ty do",desc:"Dat GDP >= 1.0B trong mot van",tier:4},
  {id:"myth_doom3",title:"Tam trung tan the",desc:"Dung Tan the nhan tao 3 lan & song sot",tier:4},
  {id:"myth_imm",title:"Huyen thoai bat tu",desc:"Cung van: song >= 300 nam, Dan >= 300M, GDP >= 300M",tier:4}
];

const TIER_LABEL = ["DE", "VUA", "KHO", "CUC KHO", "HUYEN THOAI"];
const TIER_COLOR = ["#6eeb9b", "#38bdf8", "#fb923c", "#ff5f6e", "#facc15"];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
function fmt(val) {
  const abs = Math.abs(val), s = val < 0 ? "-" : "";
  if (abs >= 1e9) return s + (abs / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return s + (abs / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return s + (abs / 1e3).toFixed(1) + "K";
  return s + abs.toFixed(0);
}
function classifyTier(pop) { return pop < 30e6 ? 0 : (pop <= 150e6 ? 1 : 2); }
