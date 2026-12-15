# @tonar/vue-kit

`@tonar/vue-kit` 是 Tonar 的 Vue 3 组件和组合式函数包，提供权限渲染、异步操作锁和本地存储等能力。

`@tonar/vue-kit` is Tonar's Vue 3 component and composables package for permission-based rendering, async action locking, and local storage.

- ✅ 支持 Vue 3+
- ✅ TypeScript 类型支持
- ✅ 仅支持 ESM（不支持 CommonJS）
- ✅ 支持 Tree-shaking

## 📦 Installation / 安装

```bash
npm install @tonar/vue-kit@latest
pnpm add @tonar/vue-kit
yarn add @tonar/vue-kit
```

## 🚀 Usage / 使用方法

```vue
<script setup lang="ts">
import { SoAuthority } from '@tonar/vue-kit/components';
import { useAsyncActionLock, useStorage } from '@tonar/vue-kit';

const userPermissions = ['dashboard:view', 'dashboard:edit'];

// 异步操作锁：提交中不可重复触发
const [isPending, submit] = useAsyncActionLock(async () => {
  await saveForm();
});

// 本地存储：支持 storage 事件同步
const [theme] = useStorage({ key: 'theme', defaultValue: 'light' });
</script>

<template>
  <SoAuthority
    :user-permissions="userPermissions"
    required-permissions="dashboard:view"
  >
    <button :disabled="isPending" @click="submit">Search ({{ theme }})</button>
  </SoAuthority>
</template>
```

## 🧩 Components / 组件

- `SoAuthority`：权限渲染组件，根据用户权限和组件所需权限决定是否渲染默认插槽
- `SoAuthority` 支持字符串、数字、字符串数组、数字数组作为权限值
- `SoAuthority` 也支持通过函数自定义权限判断逻辑

## 📖 Custom permission check / 自定义权限判断

```vue
<script setup lang="ts">
import { SoAuthority } from '@tonar/vue-kit';

const userPermissions = ['admin'];
const requiredPermissions = (
  permissions: string | number | string[] | number[]
) => Array.isArray(permissions) && permissions.includes('admin');
</script>

<template>
  <SoAuthority
    :user-permissions="userPermissions"
    :required-permissions="requiredPermissions"
  >
    <span>Only admins can see this.</span>
  </SoAuthority>
</template>
```

## 🔗 Composables / 组合式函数

- `useAsyncActionLock`：异步操作锁，根据传入异步函数确定是否可再触发，并提供运行中状态
- `useStorage`：支持事件同步的本地存储组合式函数

## 📚 TypeScript tips / 类型导入提示

```ts
import type { AuthorityProps } from '@tonar/vue-kit';
```

## 📝 License / 许可证

MIT © Sonion

欢迎 [Pull Requests](https://github.com/sonion028/tonar/pulls) 和 [Issues](https://github.com/sonion028/tonar/issues)  
源码仓库：[https://github.com/sonion028/tonar](https://github.com/sonion028/tonar)
