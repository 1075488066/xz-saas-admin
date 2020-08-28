interface CodeItem {
  code: string;
  eng: string;
  name: string;
  zh: string;
}

const countryCodeList: CodeItem[] = [
  { code: '+86', eng: 'china', name: '中国', zh: 'zhongguo' },
  { code: '+54', eng: 'Argentina', name: '阿根廷', zh: 'agenting' },
  { code: '+353', eng: 'Ireland', name: '爱尔兰', zh: 'aierlan' },
  { code: '+61', eng: 'Australia', name: '澳大利亚', zh: 'aodaliya' },
  { code: '+853', eng: 'Macau', name: '中国澳门', zh: 'aomen' },
  { code: '+92', eng: 'Pakistan', name: '巴基斯坦', zh: 'bajisitan' },
  { code: '+507', eng: 'Panama', name: '巴拿马', zh: 'banama' },
  { code: '+55', eng: 'Brazil', name: '巴西', zh: 'baxi' },
  { code: '+32', eng: 'Belgium', name: '比利时', zh: 'bilishi' },
  { code: '+45', eng: 'Denmark', name: '丹麦', zh: 'danmai' },
  { code: '+49', eng: 'Germany', name: '德国', zh: 'deguo' },
  { code: '+7', eng: 'Russia', name: '俄罗斯', zh: 'eluosi' },
  { code: '+33', eng: 'France', name: '法国', zh: 'faguo' },
  { code: '+358', eng: 'Finland', name: '芬兰', zh: 'fenlan' },
  { code: '+53', eng: 'Cuba', name: '古巴', zh: 'guba' },
  { code: '+82', eng: 'SouthKorea', name: '韩国', zh: 'hanguo' },
  { code: '+31', eng: 'Netherlands', name: '荷兰', zh: 'helan' },
  { code: '+1', eng: 'Canada', name: '加拿大', zh: 'jianada' },
  { code: '+856', eng: 'Laos', name: '老挝', zh: 'laowo' },
  { code: '+352', eng: 'Luxembourg', name: '卢森堡', zh: 'lusenbao' },
  { code: '+60', eng: 'Malaysia', name: '马来西亚', zh: 'malaixiya' },
  { code: '+1', eng: 'UnitedStates', name: '美国', zh: 'meiguo' },
  { code: '+976', eng: 'Mongolia', name: '蒙古', zh: 'menggu' },
  { code: '+377', eng: 'Monaco', name: '摩纳哥', zh: 'monage' },
  { code: '+52', eng: 'Mexico', name: '墨西哥', zh: 'moxige' },
  { code: '+212', eng: 'Morocco', name: '摩洛哥', zh: 'moluoge' },
  { code: '+977', eng: 'Nepal', name: '尼泊尔', zh: 'niboer' },
  { code: '+81', eng: 'Japan', name: '日本', zh: 'riben' },
  { code: '+41', eng: 'Switzerland', name: '瑞士', zh: 'ruishi' },
  { code: '+966', eng: 'SaudiArabia', name: '沙特阿拉伯', zh: 'shatealabo' },
  { code: '+94', eng: 'SriLanka', name: '斯里兰卡', zh: 'sililanka' },
  { code: '+66', eng: 'Thailand', name: '泰国', zh: 'taiguo' },
  { code: '+886', eng: 'Taiwan', name: '中国台湾', zh: 'taiwan' },
  { code: '+90', eng: 'Turkey', name: '土耳其', zh: 'tuerqi' },
  { code: '+58', eng: 'Venezuela', name: '委内瑞拉', zh: 'weineiruila' },
  { code: '+380', eng: 'Ukraine', name: '乌克兰', zh: 'wukelan' },
  { code: '+852', eng: 'HongKong', name: '中国香港', zh: 'xianggang' },
  { code: '+30', eng: 'Greece', name: '希腊', zh: 'xila' },
  { code: '+65', eng: 'Singapore', name: '新加坡', zh: 'xinjiapo' },
  { code: '+64', eng: 'NewZealand', name: '新西兰', zh: 'xinxilan' },
  { code: '+39', eng: 'Italy', name: '意大利', zh: 'yidali' },
  { code: '+98', eng: 'Iran', name: '伊朗', zh: 'yilang' },
  { code: '+91', eng: 'India', name: '印度', zh: 'yindu' },
  { code: '+62', eng: 'Indonesia', name: '印度尼西亚', zh: 'yindunixiya' },
  { code: '+44', eng: 'UnitedKingdom', name: '英国', zh: 'yingguo' },
  { code: '+84', eng: 'Vietnam', name: '越南', zh: 'yuenan' },
  { code: '+34', eng: 'Spain', name: '西班牙', zh: 'xibanya' },
];

export default countryCodeList 