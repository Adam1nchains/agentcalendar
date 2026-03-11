export function SignOutButton() {
  return (
    <form action="/api/logout" method="post">
      <button type="submit" className="button secondary">
        Sign out
      </button>
    </form>
  );
}
