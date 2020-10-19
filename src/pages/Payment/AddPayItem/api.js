import { get } from '@/utils/request';

export default {
  // // 查询品牌名列表
  // getBrandNames: `/brand/selectBrandNameAndId`,
  // // 获取商品id
  // getProductId: `/tenantProduct/getProductId`,
  // // 发布商品信息
  // addGoods: `/tenantProduct/baseProductInfo`,
  // //  供应商列表
  // getSupplierList: `/storage/tenantSupplier/findSupplierIdAndName`,
  // // 获取计量单位
  // getStockUnit: `/tenantUnit/selectSellOrStockUnit`,
  // 获取后台类目
  getBackCate: `/tenantBackCate/selectFirstBackCate`,
  // 获取后台类目ById
  getBackCateById: `/tenantBackCate/selectNextBackCate`,
  // 获取规格列表
  getSpecList: `/sysBackendCategoryAttr/selectSysCategoryAttr`,
  // 设置常用类目
  addBackPopularCate: `/tenantBackCate/setBackPopularCate`,
  // 删除常用类目
  deleteBackPopularCate: `/tenantBackCate/setNoBackPopularCate`,
  // 获取常用类目
  getBackPopularCate: `/tenantBackCate/selectBackPopularCate`,
  // 添加规格
  addSpec: `/sysBackendCategoryAttr/insertSysCategoryAttr`,
  // 添加规格值
  addSpecValue: `/sysBackendCategoryAttr/insertSysCategoryAttrValue`,
  //  获取全部后台类目
  getAllBackCateList: `/tenantBackCate/selectBackCateByConditions`,
};

export const getSysMultiProduct = () =>
  get('/saasoperation/sysMultiProduct/findSysMultiProductList').then(({ data }) => {
    return data;
  });
