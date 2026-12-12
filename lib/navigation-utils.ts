
export function isActiveRoute(
  pathname: string,
  href: string,
  currentQuery: string = ""
): boolean {
  const [targetPath, targetQuery] = href.split("?");

  if (targetPath === "/") {
    return pathname === "/";
  }

  if (targetQuery) {
    if (pathname !== targetPath) {
      return false;
    }

    const currentParams = new URLSearchParams(currentQuery);
    const targetParams = new URLSearchParams(targetQuery);

    return Array.from(targetParams.entries()).every(
      ([key, value]) => currentParams.get(key) === value
    );
  }

  if (targetPath === "/games" && pathname === "/games") {
    const params = new URLSearchParams(currentQuery);

    return !params.has("type");
  }

  return (
    pathname === targetPath ||
    pathname.startsWith(`${targetPath}/`)
  );
}
