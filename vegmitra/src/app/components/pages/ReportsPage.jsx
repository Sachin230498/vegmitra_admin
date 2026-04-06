import { Card } from '../ui/card';

export function ReportsPage() {
  return (
    <div className="space-y-4">
      <Card className="p-6 dark:bg-gray-800 dark:border-gray-700 border-l-4 border-l-blue-500">
        <h2 className="text-xl text-gray-900 dark:text-white mb-1">Reports</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Generate and view business reports</p>
      </Card>

      <Card className="p-12 dark:bg-gray-800 dark:border-gray-700 flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">Reports page content coming soon...</p>
      </Card>
    </div>
  );
}
