"use client";
interface ErrorProps {
  error: Error;
}
export default function ErrorPage({ error }: ErrorProps) {
  return <p role="alert">Could not fetch note details. {error.message}</p>;
}
