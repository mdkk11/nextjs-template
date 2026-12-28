# Next.js Frontend Template

Next.js App Routerを使ったフロントエンド開発用のテンプレートです。
開発・テスト・品質管理の設定を用意しています。認証、データベース、永続化など、プロダクト固有の機能は含みません。

## Stack

| 用途               | ツール                             |
| ------------------ | ---------------------------------- |
| フレームワーク     | Next.js / React / TypeScript       |
| スタイリング・UI   | Tailwind CSS / Base UI / Lucide    |
| バリデーション     | Zod / T3 Env                       |
| テスト             | Vitest / Storybook / Playwright    |
| 品質管理           | Oxlint / Oxfmt / Knip / Lefthook   |
| パッケージ管理・CI | pnpm / GitHub Actions / Dependabot |

## Getting Started

Node.jsとpnpmのバージョンは`package.json`で固定しています。

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm exec playwright install chromium
pnpm dev
```

開発サーバーは`http://localhost:3000`で起動します。

## 料金シミュレーター

トップページから `/example` を開くと、人数や容量の変更に応じて料金の内訳が変わります。Proで12人、500 GB、Analyticsありを選ぶと月額290ドルです。年払いでは合計2,784ドル、年間の節約額は696ドルです。

「Share link」で共有できるのは選んだ構成だけです。「Generate estimate」を押すとサーバーが金額を再計算します。見積もりは保存されません。テスト方法は[Testing](docs/testing.md)を参照してください。

### サンプルの取り外し

1. `src/app/page.tsx` からサンプルの紹介とリンクを削除し、`src/app/example/`、`src/app/api/estimates/`、`src/features/pricing/`、`e2e/pricing.spec.ts` を削除します。
2. `pnpm knip` で未使用のアイコンを調べ、ほかの画面で使っていないものを削除します。ほかに利用箇所がなければ `pnpm remove -D @tanstack/oracles fast-check` を実行します。Lucideのアイコンをすべて削除した場合は `pnpm remove lucide-react` も実行してください。
3. 削除したテストやStoryの代わりに、新しいアプリケーションのテストとStoryを用意します。文書も更新し、`pnpm verify` と `pnpm test:e2e` で確認します。

## Env

環境変数は`src/lib/env.ts`で検証し、アプリケーションコードでは`process.env`を直接参照せず、検証済みの`env`を使います。
`APP_URL`はmetadata、robots、sitemapの基準URLです。共有可能な値は`.env.example`に記載し、ローカル用の`.env*`はGitの管理対象外です。

## Commands

| コマンド         | 内容                                                   |
| ---------------- | ------------------------------------------------------ |
| `pnpm dev`       | 開発サーバーを起動                                     |
| `pnpm verify`    | 整形、Lint、型検査、未使用コード、テスト、ビルドを確認 |
| `pnpm test:e2e`  | E2Eを実行。`verify`には含まれません                    |
| `pnpm storybook` | Storybookを起動                                        |

実装完了時は`pnpm verify`でまとめて確認できます。E2Eは必要に応じて別途実行します。その他のコマンドは`package.json`を参照してください。

## Docs

設計と運用の詳細は[ドキュメント一覧](docs/README.md)を参照してください。
AIエージェント向けの実装規約は[AGENTS.md](AGENTS.md)にあります。
