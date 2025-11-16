import { CallsService } from './services/calls.service';

async function run() {
  const svc = CallsService.getInstance();
  const result = await svc.getCalls({ page: '1', limit: '5' } as any);
  console.log('Service result:', JSON.stringify(result, null, 2));
}

run().catch((e) => {
  console.error('Debug script error:', e);
  process.exit(1);
});
