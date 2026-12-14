# uma-assets-07-3d-env

赛马娘官方 3D 环境资源（`3d/env`、`3d/effect`、`3d/bg`），CI 拉取后按 90MB 分卷存 Release。

## 结论在哪

本仓库只存素材。逆向结论与格式规格在 `uma-offline`：

- 索引：https://github.com/xf8410/uma-offline/blob/main/ci/README.md
- 机器可读索引：https://raw.githubusercontent.com/xf8410/uma-offline/main/ci/INDEX.json
- 环境包是加密的，方案见：https://github.com/xf8410/uma-offline/blob/main/ci/AB_DECRYPT_SOLVED.md
- 场景图解析：https://github.com/xf8410/uma-offline/blob/main/ci/RENDER_SKIN_EXTRACT.md

## 存储策略

仓库本体不放资源文件，全部走 Release：避免大文件进 git 历史（上一个仓库因此涨到 6GB 爆掉）；
单附件上限 2GB，本仓按 90MB 一卷；仓库只保留 `dl_env.mjs`、`env-manifest-slim.json` 与工作流。

## 使用

1. Release `assets-v1` 下载 `env-part001.tar` … `env-part017.tar` 与 `missing.txt`
2. 解包：`for f in env-part*.tar; do tar -xf "$f" -C packs/env; done`
3. `missing.txt` 是本次拉取失败的 bundle 名，重跑 `pack-env` 工作流可补齐

清单范围：12,353 个 bundle，合计 1,476MB。