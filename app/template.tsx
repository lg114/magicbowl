// App Router template：每次路由切换都会重新挂载，让所有页面（首页 / 文章 / 文章详情 / 项目 / 404）
// 共享同一套克制、统一的正文切入过渡，同时保持 RootLayout 里的顶部导航与页脚纹丝不动。
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="route-shell">{children}</div>;
}
