"use client";
interface ErrorProps {
  error: Error;
}
export default function ErrorPage({ error }: ErrorProps) {
  return <p role="alert">Could not fetch the list of notes. {error.message}</p>;
}
