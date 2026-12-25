import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: HomeStub,
});

function HomeStub() {
  return <main>Judex Labs</main>;
}
