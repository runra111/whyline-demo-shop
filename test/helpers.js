// Starts the app on a free port for the duration of one test.
export async function listen(t, app) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  return `http://localhost:${server.address().port}`;
}
