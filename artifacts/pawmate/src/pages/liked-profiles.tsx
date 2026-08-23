import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MessageCircle, HeartOff, PawPrint } from "lucide-react";
import {
  useListSentLikes,
  useRemoveLike,
  useGetMyProfile,
  useListMyPets,
  getListSentLikesQueryKey,
  type SentLike,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiErrorMessage } from "@/lib/api-error";
import { useT, useTn, useDateFnsLocale } from "@/lib/i18n";
import { Duet } from "@/components/duet";
import { PawMark } from "@/components/paw-mark";
import { CompatBadge } from "@/components/compatibility";
import { calcCompatScore } from "@/components/compatibility-score";


/**
 * One person in the list.
 *
 * A row rather than the photo tile this screen used to draw: §2.1 puts the
 * duet at 56/24 here and §2.2 asks for a small badge, and both of those are
 * measurements for a row. The tile showed one face at a time; the row shows
 * eight, which is what a list is for.
 */
function LikeRow({
  sentLike,
  score,
  onUnlike,
  removing,
}: {
  sentLike: SentLike;
  score: number;
  onUnlike: () => void;
  removing: boolean;
}) {
  const t = useT();
  const dateLocale = useDateFnsLocale();
  const profile = sentLike.likedUser;
  const pet = profile.pets[0];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: removing ? 0 : 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25 }}
      className="flex items-center gap-3.5 px-3 py-3 bg-cream border border-line"
      style={{ borderRadius: "var(--radius-panel)" }}
      data-testid={`card-liked-${sentLike.id}`}
    >
      <Link href={`/profile/${profile.id}`} data-testid={`link-liked-profile-${profile.id}`}>
        <Duet
          ownerName={profile.firstName}
          ownerAvatarUrl={profile.avatarUrl}
          petName={pet?.name}
          petPhotoUrl={pet?.photoUrl}
          size="md"
        />
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <Link
            href={`/profile/${profile.id}`}
            className="truncate"
            style={{ fontFamily: "var(--font-display)", fontWeight: 500, color: "var(--deep)", fontSize: "1.05rem" }}
          >
            {profile.firstName}{profile.age ? `, ${profile.age}` : ""}
          </Link>
          <CompatBadge score={score} className="ml-auto flex-shrink-0" />
        </div>

        <p className="text-xs truncate mt-0.5" style={{ color: "var(--bark)" }}>
          {profile.city && pet
            ? t("liked.petLine", { city: profile.city, pet: pet.name })
            : (profile.city ?? pet?.name ?? "")}
        </p>

        <p className="text-[10px] mt-1" style={{ color: "var(--stone)" }}>
          {t("liked.likedAgo", {
            when: formatDistanceToNow(new Date(sentLike.likedAt), { addSuffix: true, locale: dateLocale }),
          })}
        </p>
      </div>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        <Button
          variant="outline"
          size="icon"
          className="w-9 h-9 rounded-full border-line hover:bg-destructive/10 hover:border-destructive/30 hover:text-destructive"
          onClick={onUnlike}
          disabled={removing}
          title={t("liked.unlike")}
          data-testid={`btn-unlike-${sentLike.id}`}
        >
          <HeartOff className="w-4 h-4" />
        </Button>

        <Link href="/messages" data-testid={`link-message-${profile.id}`}>
          <Button
            className="h-9 rounded-full text-xs font-medium gap-1.5 px-4"
            style={
              sentLike.mutualMatch
                ? { background: "var(--forest)", color: "#fff" }
                : { background: "transparent", color: "var(--forest)", border: "1px solid var(--forest)" }
            }
            data-testid={`btn-message-${profile.id}`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {sentLike.mutualMatch ? t("liked.sendMessage") : t("liked.sayHello")}
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}

export default function LikedProfiles() {
  const t = useT();
  const tn = useTn();
  const dateLocale = useDateFnsLocale();
  const { data, isLoading } = useListSentLikes();
  const { data: me } = useGetMyProfile();
  const { data: myPets } = useListMyPets();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const removeLike = useRemoveLike();
  const [pendingUnlike, setPendingUnlike] = useState<SentLike | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);


  const handleUnlike = async () => {
    if (!pendingUnlike) return;

    const { id } = pendingUnlike;
    setPendingUnlike(null);
    setRemovingId(id);

    try {
      await removeLike.mutateAsync({ likeId: id });
      await queryClient.invalidateQueries({ queryKey: getListSentLikesQueryKey() });
    } catch (err) {
      toast({
        variant: "destructive",
        title: t("liked.couldNotRemove"),
        description: apiErrorMessage(err, t("common.tryAgain")),
      });
    } finally {
      setRemovingId(null);
    }
  };

  const liked = data?.items ?? [];
  const mutualCount = liked.filter((item) => item.mutualMatch).length;

  /*
   * Two sections rather than two tabs (§ point 5). A tab hides half the list
   * behind a click; a section shows the whole thing and still says which half
   * is which — and the half that can be talked to comes first, because that is
   * the half with something to do.
   */
  const talking = liked.filter((item) => item.mutualMatch);
  const waiting = liked.filter((item) => !item.mutualMatch);

  /** Both halves come from real profiles — there is no assumed viewer. */
  const scoreFor = (sentLike: SentLike) =>
    calcCompatScore({
      myPetSpecies: myPets?.[0]?.species,
      myLifestyle: me?.lifestyleTags ?? [],
      myLookingFor: me?.lookingFor ?? [],
      theirPetSpecies: sentLike.likedUser.pets[0]?.species,
      theirLifestyle: sentLike.likedUser.lifestyleTags,
      theirLookingFor: sentLike.likedUser.lookingFor,
      theirTraits: sentLike.likedUser.pets[0]?.traits,
    }).total;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Page Header */}
      <div className="border-b border-border bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mb-2">
                {t("liked.title")}
              </h1>
              <p className="text-muted-foreground text-sm">
                {tn("liked.profilesLiked", liked.length)}
                {mutualCount > 0 && (
                  <span className="ml-2 inline-flex items-center gap-1 font-medium" style={{ color: "var(--forest)" }}>
                    <PawMark size={13} />
                    {tn("liked.mutualMatches", mutualCount)}
                  </span>
                )}
              </p>
            </div>

          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-[1.75rem] border border-border bg-card overflow-hidden animate-pulse" style={{ aspectRatio: "4/5" }}>
                <div className="w-full h-full bg-secondary" />
              </div>
            ))}
          </div>
        ) : liked.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-32"
          >
            <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
              <PawPrint className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="font-serif text-2xl text-foreground mb-3">
              {t("liked.noneYet")}
            </h2>
            <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
              {t("liked.goDiscover")}
            </p>
            <Link href="/discover" data-testid="link-go-discover">
              <Button className="rounded-full px-8 bg-primary text-primary-foreground">
                {t("liked.browse")}
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-9 pb-6">
            {([
              ["liked.sectionTalking", talking],
              ["liked.sectionWaiting", waiting],
            ] as const).map(([titleKey, items]) =>
              items.length === 0 ? null : (
                <section key={titleKey}>
                  <h2
                    className="text-[11px] font-bold uppercase tracking-widest mb-3"
                    style={{ color: "var(--stone)" }}
                  >
                    {t(titleKey)} ({items.length})
                  </h2>
                  <div className="space-y-2.5">
                    <AnimatePresence initial={false}>
                      {items.map((sentLike) => (
                        <LikeRow
                          key={sentLike.id}
                          sentLike={sentLike}
                          score={scoreFor(sentLike)}
                          removing={removingId === sentLike.id}
                          onUnlike={() => setPendingUnlike(sentLike)}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </section>
              ),
            )}
          </div>
        )}
      </div>

      <AlertDialog open={!!pendingUnlike} onOpenChange={(open) => !open && setPendingUnlike(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingUnlike
                ? t("liked.confirmTitle", { name: pendingUnlike.likedUser.firstName })
                : t("liked.confirmTitleGeneric")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingUnlike?.mutualMatch
                ? t("liked.endsMatch")
                : t("liked.notMutual")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="btn-unlike-cancel">{t("liked.keepIt")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleUnlike} data-testid="btn-unlike-confirm">
              {pendingUnlike?.mutualMatch ? t("liked.unmatch") : t("liked.removeLike")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
