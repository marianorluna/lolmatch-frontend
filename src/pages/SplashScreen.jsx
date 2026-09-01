import { IndeterminateProgress } from "../components/ui/indeterminate-progress";
import { Button } from "../components/ui/button";
import { IMG_DEFAULT } from "../constants/images";

export function SplashScreen({
  message = "Waking up server...",
  error = null,
  onRetry,
}) {
  return (
    <div className="flex flex-col h-screen bg-muted px-4 py-8">
      <div className="flex flex-col items-center justify-center flex-grow">
        <div className="mb-12">
          <img
            src={IMG_DEFAULT.logo.src}
            alt={IMG_DEFAULT.logo.alt}
            className="h-54 animate-fade-in animate-duration-[3000ms] drop-shadow-[0_0_8px_#c8aa6e]"
          />
        </div>

        <h1 className="text-6xl font-bold mb-12 text-center">LOL MATCH</h1>

        {error ? (
          <div className="flex flex-col items-center gap-4">
            <p className="text-xl text-center text-red-400 max-w-md">{error}</p>
            <Button onClick={onRetry} variant="outline">
              Retry
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <p className="text-2xl text-gray-300">{message}</p>

            <div className="w-64">
              <IndeterminateProgress />
            </div>

            <p className="text-lg text-gray-400">Loading...</p>
          </div>
        )}
      </div>

      <p className="text-xl font-medium text-gray-300 text-center pb-4">
        Don&apos;t fight alone.
      </p>
    </div>
  );
}
