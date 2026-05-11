import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from "react";
import styles from "./index.module.css";

type ButtonVariant = "yellow" | "orange" | "ghost";

type SharedProps = {
  children: ReactNode;
  className?: string;
  variant?: ButtonVariant;
};

type LinkButtonProps = SharedProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    as?: never;
    href: string;
  };

type NativeButtonProps = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    as?: never;
    href?: never;
  };

type SpanButtonProps = SharedProps &
  HTMLAttributes<HTMLSpanElement> & {
    as: "span";
    href?: never;
  };

export type ButtonProps = LinkButtonProps | NativeButtonProps | SpanButtonProps;

function classNames(...values: Array<string | false | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function Button({ children, className, variant = "yellow", ...props }: ButtonProps) {
  const buttonClassName = classNames(styles.button, styles[variant], className);

  if (props.as === "span") {
    const { as: _as, ...spanProps } = props;

    return (
      <span className={buttonClassName} {...spanProps}>
        {children}
      </span>
    );
  }

  if ("href" in props && props.href) {
    const { href, ...linkProps } = props as LinkButtonProps;

    return (
      <Link href={href} className={buttonClassName} {...linkProps}>
        {children}
      </Link>
    );
  }

  return (
    <button className={buttonClassName} {...(props as NativeButtonProps)}>
      {children}
    </button>
  );
}
