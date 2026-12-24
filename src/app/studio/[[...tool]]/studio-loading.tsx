import { MiroriWordmark } from "@/components/brand/mirori-wordmark";

import styles from "./studio-loading.module.css";

type Props = {
  /** Replaces the default line, for example when loading is slow. */
  message?: string;
  /** Buttons shown under the message when the editor can do something. */
  children?: React.ReactNode;
  leaving?: boolean;
};

/** Mirori screen shown until the CMS has something to click. Also the server fallback. */
export function StudioLoading({
  message = "Preparing your workspace",
  children,
  leaving = false,
}: Props) {
  return (
    <div className={styles.screen} data-leaving={leaving || undefined}>
      <div className={styles.content}>
        <MiroriWordmark variant="light" priority className={styles.wordmark} />
        <span className={styles.track} aria-hidden="true">
          <span className={styles.bar} />
        </span>
        <p className={styles.message} role="status">
          {message}
        </p>
        {children ? <div className={styles.actions}>{children}</div> : null}
      </div>
    </div>
  );
}
