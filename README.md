# uma-assets-07-3d-env

赛马娘官方 3D 环境资源（`3d/env`、`3d/effect`、`3d/bg`）。

## 存储策略（重要）

**仓库本体不放任何资源文件。** 全部资源通过 CI 拉取后打进分卷 tar，直接上传到 Release：

- 避免大文件进入 git 历史（上一个仓库就是因此涨到 6GB 爆掉）
- Release 附件不计入仓库体积，单个附件上限 2GB，本仓库按 90MB 一卷
- 仓库里只保留 `dl_env.mjs`、`env-manifest.json`（1.4MB 清单）与工作流

## 使用

1. Actions → `pack-env` → Run workflow
2. 完成后在 Release `assets-v1` 下载 `env-partNNN.tar`
3. 本地 `tar -xf env-partNNN.tar -C packs/env`

清单范围：12,353 个 bundle，合计 1,476MB。
