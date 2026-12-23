# xxx商城

基于 uni-app 和 Vue 3 的跨平台商城前端，包含商品浏览、购物车、会员资料、收货地址和订单流程，支付使用模拟接口。

## 技术栈

- uni-app、Vue 3、Pinia、TypeScript、SCSS
- uni-ui：`uni-search-bar`、`uni-icons` 和 `uni-scss`
- `uni.request` 和 `uni.uploadFile`：接口请求与头像上传
- uni 本地存储：登录令牌、会员资料及页面间临时数据

## 功能

| 模块 | 功能 |
| --- | --- |
| 首页 | 轮播图、分类入口、热门推荐、猜你喜欢、下拉刷新 |
| 分类和商品 | 分类浏览、热门主题、商品详情、图片预览、规格和库存选择 |
| 购物车 | 添加商品、修改数量、选择商品、删除和结算 |
| 会员 | 登录、编辑资料、上传头像、退出登录 |
| 收货地址 | 新增、编辑、删除地址，设置默认地址，下单时选择地址 |
| 订单 | 预结算、提交订单、订单列表和详情、取消订单、确认收货、删除订单、再次购买 |
| 支付 | 调用测试接口进行模拟支付 |

## 项目结构

```text
shop/
├── api/                 # 商城、会员、购物车、订单接口及类型
├── components/mall/     # 商品网格、推荐列表等组件
├── composables/         # 可复用的页面逻辑
├── pages/               # 首页、分类、购物车、我的、登录等页面
├── pagesMember/         # 会员资料、设置和地址页面
├── pagesOrder/          # 下单、订单详情、支付和订单列表页面
├── static/              # 图片和底部导航图标
├── stores/              # 用户和购物车共享状态
├── styles/              # 公共样式
├── uni_modules/         # 本地 uni-ui 组件
├── utils/               # 会员及商城工具函数
├── App.vue              # 应用入口组件
├── main.js              # 应用初始化
├── manifest.json        # 应用及各平台配置
├── pages.json           # 页面、导航和全局样式配置
└── uni.scss             # 全局样式变量
```



## 本地运行

1. 在项目根目录执行 `npm install --legacy-peer-deps` 安装 Pinia 持久化插件；Pinia 本身由 HBuilderX 内置。
2. 使用 HBuilderX 打开项目根目录，选择运行到浏览器或微信开发者工具。
3. 运行微信小程序前，在 `manifest.json` 的 `mp-weixin.appid` 中配置自己的有效 AppID，并在微信开发者工具中打开相应项目。


## 接口与数据

商城接口地址在 `api/request.ts` 中配置：

```text
https://pcapi-xiaotuxian-front-devtest.itheima.net
```


接口按业务拆分：

- `api/shop.ts`：首页、分类、热门推荐和商品详情。
- `api/cart.ts`：购物车查询和操作。
- `api/member.ts`：登录、会员资料、头像、收货地址和地区数据。
- `api/order.ts`：订单、预结算和模拟支付。
- `api/types.ts`：接口数据类型。

省市区数据从独立地址获取：`https://yjy-oss-files.oss-cn-zhangjiakou.aliyuncs.com/tuxian/area.json`。项目不包含上述接口的后端实现，接口可用性和数据由外部服务决定。

## 登录与使用限制

- 搜索接口服务端暂未实现，所以搜索功能目前不可用
- 非微信小程序平台提供账号密码登录和演示手机号模拟登录。模拟登录使用固定测试号码，结果取决于服务端数据。
- 微信小程序使用手机号授权登录。需要有效 AppID、相应微信能力及兼容的后端配置；当前接口沿用参考项目的 `encryptedData` 和 `iv` 协议，真实授权流程仍需联调验证。
- 支付是演示性质的模拟支付，不涉及真实扣款。
## 注意事项
- 项目接口文档：[](https://s.apifox.cn/0e6ee326-d646-41bd-9214-29dbf47648fa/api-43426882)，请遵守接口文档使用规范
- 本项目仅用于学习和开发测试，请遵守接口来源及相关平台的使用条款。
