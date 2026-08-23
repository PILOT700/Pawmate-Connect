import { useParams, Link, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Heart,
  MapPin,
  MessageCircle,
  ArrowLeft,
  Loader,
  PawPrint,
  MoreHorizontal,
  Ban,
  Flag,
} from "lucide-react";
import { motion } from "framer-motion";
import { CompatibilityScore } from "@/components/compatibility-score";
import { MatchCelebrationModal } from "@/components/match-celebration-modal";
import type { CompatibilityInput } from "@/components/compatibility-score";
import { StoryStrip } from "@/components/story-strip";
import type { Story } from "@/components/story-viewer";
import {
  useGetMyProfile,
  useGetUserProfile,
  useListMyPets,
  useListUserPets,
  useListUserStories,
  useMarkStoryViewed,
  useBlockUser,
  useReportUser,
  useCreateLike,
  useListSentLikes,
  getListSentLikesQueryKey,
  type ReportReason,
  getGetMyProfileQueryKey,
  getGetUserProfileQueryKey,
  getListMyPetsQueryKey,
  getListUserPetsQueryKey,
  getListUserStoriesQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiErrorMessage } from "@/lib/api-error";
import { useT, useTn, type TranslationKey } from "@/lib/i18n";
import { lifestyleTagKey } from "@/lib/lifestyle-tags";
import { Duet } from "@/components/duet";
import { profileCompletion } from "@/lib/profile-completion";

const FALLBACK_IMAGE = "/profile1.png";

const REPORT_REASONS: { value: ReportReason; label: TranslationKey }[] = [
  { value: "harassment", label: "profile.reasonHarassment" },
  { value: "spam", label: "profile.reasonSpam" },
  { value: "fake_profile", label: "profile.reasonFake" },
  { value: "inappropriate_content", label: "profile.reasonInappropriate" },
  { value: "animal_welfare", label: "profile.reasonAnimalWelfare" },
  { value: "other", label: "profile.reasonOther" },
];

export default function Profile() {
  const t = useT();
  const tn = useTn();
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const blockUser = useBlockUser();
  const reportUser = useReportUser();
  const createLike = useCreateLike();
  // The profile endpoint carries no "you already liked this person" flag, and
  // sent likes only arrive a page at a time — deriving it from those would go
  // wrong for anyone with a long list. So this tracks the like made here, and
  // liking twice is harmless: the server does nothing on a duplicate.
  const [liked, setLiked] = useState(false);
  const [matchOpen, setMatchOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>("harassment");
  const [reportDetails, setReportDetails] = useState("");

  // "/profile/me" and a link to your own id are the same page.
  const isOwnProfile = !id || id === "me" || id === currentUser?.id;
  const userId = isOwnProfile ? currentUser?.id : id;

  const myProfile = useGetMyProfile({
    query: { queryKey: getGetMyProfileQueryKey(), enabled: isOwnProfile },
  });
  const otherProfile = useGetUserProfile(id ?? "", {
    query: { queryKey: getGetUserProfileQueryKey(id ?? ""), enabled: !isOwnProfile && !!id },
  });
  const myPets = useListMyPets({
    query: { queryKey: getListMyPetsQueryKey(), enabled: isOwnProfile },
  });
  const otherPets = useListUserPets(id ?? "", {
    query: { queryKey: getListUserPetsQueryKey(id ?? ""), enabled: !isOwnProfile && !!id },
  });

  const profile = isOwnProfile ? myProfile.data : otherProfile.data;
  const pets = (isOwnProfile ? myPets.data : otherPets.data) ?? [];
  const pet = pets[0];

  const profileLoading = isOwnProfile ? myProfile.isLoading : otherProfile.isLoading;
  const profileError = isOwnProfile ? myProfile.error : otherProfile.error;

  const { data: storiesData, isLoading: storiesLoading } = useListUserStories(userId ?? "", {
    query: { queryKey: getListUserStoriesQueryKey(userId ?? ""), enabled: !!userId },
  });
  const markViewedMutation = useMarkStoryViewed();

  // Only for your own profile: the bar and the tiles are about your progress,
  // and showing them on someone else's page would be reporting on a stranger.
  const { data: sentLikes } = useListSentLikes(undefined, {
    query: { queryKey: getListSentLikesQueryKey(), enabled: isOwnProfile },
  });

  const stories: Story[] = (storiesData ?? []).map((s) => ({
    id: s.id,
    image: s.imageUrl || "",
    caption: s.caption || "",
    petMoment: s.isPetMoment || false,
  }));

  // Mark stories as viewed once they've been rendered.
  useEffect(() => {
    storiesData?.forEach((story) => {
      if (!story.viewed) {
        markViewedMutation.mutateAsync({ storyId: story.id }).catch((err: unknown) => {
          console.error("Failed to mark story as viewed:", err);
        });
      }
    });
    // markViewedMutation is intentionally excluded — it is recreated each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storiesData]);

  const handleLike = async () => {
    if (!id) return;
    setLiked(true);

    try {
      const result = await createLike.mutateAsync({ data: { likedUserId: id } });
      if (result.isMatch) setMatchOpen(true);
    } catch (err) {
      setLiked(false);
      toast({
        variant: "destructive",
        title: t("profile.couldNotLike"),
        description: apiErrorMessage(err, t("common.tryAgain")),
      });
    }
  };

  const handleBlock = async () => {
    if (!id) return;
    setBlockOpen(false);

    try {
      await blockUser.mutateAsync({ data: { userId: id } });
      toast({ title: t("profile.blocked"), description: t("profile.blockedBody") });
      setLocation("/discover");
    } catch (err) {
      toast({
        variant: "destructive",
        title: t("profile.couldNotBlock"),
        description: apiErrorMessage(err, t("common.tryAgain")),
      });
    }
  };

  const handleReport = async () => {
    if (!id) return;
    setReportOpen(false);

    try {
      await reportUser.mutateAsync({
        data: { userId: id, reason: reportReason, details: reportDetails || undefined },
      });
      setReportDetails("");
      toast({ title: t("profile.reportSent"), description: t("profile.reportSentBody") });
    } catch (err) {
      toast({
        variant: "destructive",
        title: t("profile.couldNotReport"),
        description: apiErrorMessage(err, t("common.tryAgain")),
      });
    }
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
          <PawPrint className="w-7 h-7 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-2xl text-foreground mb-2">{t("profile.notFound")}</h1>
        <p className="text-muted-foreground mb-6">{t("profile.notFoundBody")}</p>
        <Link href="/discover">
          <Button className="rounded-full px-8">{t("profile.backToDiscover")}</Button>
        </Link>
      </div>
    );
  }

  const heroImage = profile.avatarUrl || FALLBACK_IMAGE;

  const completion = profileCompletion({
    avatarUrl: profile.avatarUrl,
    age: profile.age,
    city: profile.city,
    bio: profile.bio,
    lifestyleTags: profile.lifestyleTags,
    lookingFor: profile.lookingFor,
    petName: pet?.name,
    petPhotoUrl: pet?.photoUrl,
  });

  const stats = [
    { key: "profile.statLikes" as const, value: sentLikes?.items.length ?? 0 },
    { key: "profile.statMutual" as const, value: sentLikes?.items.filter((l) => l.mutualMatch).length ?? 0 },
    { key: "profile.statStories" as const, value: stories.length },
  ];
  const compatInput: CompatibilityInput = {
    theirPetSpecies: pet?.species,
    theirLifestyle: profile.lifestyleTags,
    theirLookingFor: profile.lookingFor,
    theirTraits: pet?.traits ?? [],
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Image */}
      <div className="relative h-[50vh] md:h-[60vh] w-full">
        {/* Cropped just above centre. The band is wide and short, so a portrait
            photo overflows it by more than its own height — small shifts here
            move the subject a long way, and anything near the top loses the
            face behind the card below. */}
        <img src={heroImage} alt={profile.firstName} className="w-full h-full object-cover object-[center_45%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

        <Link href="/discover" className="absolute top-6 left-6 z-10" data-testid="btn-back">
          <Button variant="outline" size="icon" className="rounded-full bg-background/50 backdrop-blur-md border-transparent hover:bg-background/80">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </Button>
        </Link>
      </div>

      <div className="container mx-auto px-4 md:px-8 max-w-4xl -mt-32 relative z-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-[3rem] p-8 md:p-12 shadow-xl border border-card-border/50"
        >
          {/* Story Strip */}
          {(storiesLoading || stories.length > 0) && (
            <div className="mb-8">
              <h2 className="font-serif text-xl font-medium text-foreground mb-4">{t("profile.moments")}</h2>
              {storiesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <StoryStrip name={profile.firstName} avatar={heroImage} stories={stories} />
              )}
            </div>
          )}

          {/* Name + actions */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10 border-b border-border pb-8">
            <div className="flex items-center gap-5">
              <Duet
                ownerName={profile.firstName}
                ownerAvatarUrl={profile.avatarUrl}
                petName={pet?.name}
                petPhotoUrl={pet?.photoUrl}
                size="lg"
                ringColor="var(--color-card)"
              />
              <div>
                {/* Signed by the pair (§2.5): the animal is not a detail on this
                    page, it is half of who the profile is about. */}
                <h1
                  className="text-4xl md:text-5xl mb-2"
                  style={{ fontFamily: "var(--font-display)", fontWeight: 500, color: "var(--deep)" }}
                >
                  {pet
                    ? t("profile.pairTitle", { owner: profile.firstName, pet: pet.name })
                    : `${profile.firstName}${profile.age ? `, ${profile.age}` : ""}`}
                </h1>
                {profile.city && (
                  <div className="flex items-center gap-2" style={{ color: "var(--bark)" }}>
                    <MapPin className="w-4 h-4" />
                    <span>{profile.city}{profile.age ? ` · ${profile.age}` : ""}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-4 w-full md:w-auto">
              {isOwnProfile ? (
                <Link href="/create-profile" data-testid="btn-edit-profile" className="flex-1 md:flex-none">
                  <Button size="lg" variant="outline" className="w-full rounded-full px-8 h-14 border-border">
                    {t("profile.edit")}
                  </Button>
                </Link>
              ) : (
                <>
                  <Button
                    size="lg"
                    onClick={handleLike}
                    disabled={liked || createLike.isPending}
                    className="flex-1 md:flex-none rounded-full px-8 bg-accent text-accent-foreground hover:bg-accent/90 shadow-sm border border-accent-foreground/10 h-14"
                    data-testid="btn-profile-like"
                  >
                    <Heart className="w-5 h-5 mr-2 fill-current" /> {liked ? t("profile.likedState") : t("profile.like")}
                  </Button>
                  <Link href="/messages" data-testid="btn-profile-message" className="flex-1 md:flex-none">
                    <Button size="lg" variant="outline" className="w-full rounded-full px-8 h-14 border-border">
                      <MessageCircle className="w-5 h-5 mr-2" /> {t("profile.message")}
                    </Button>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="lg"
                        variant="outline"
                        className="rounded-full h-14 w-14 p-0 border-border flex-shrink-0"
                        aria-label={t("profile.moreOptions", { name: profile.firstName })}
                        data-testid="btn-profile-more"
                      >
                        <MoreHorizontal className="w-5 h-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setReportOpen(true)} data-testid="menu-report">
                        <Flag className="w-4 h-4 mr-2" /> {t("profile.reportName", { name: profile.firstName })}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setBlockOpen(true)}
                        className="text-destructive focus:text-destructive"
                        data-testid="menu-block"
                      >
                        <Ban className="w-4 h-4 mr-2" /> {t("profile.blockName", { name: profile.firstName })}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              )}
            </div>
          </div>

          {isOwnProfile && (
            <div className="mb-10 space-y-5" data-testid="profile-progress">
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-sm" style={{ color: "var(--bark)" }}>
                    {t("profile.completion", { percent: completion.percent })}
                  </span>
                  <span
                    className="text-2xl"
                    style={{ fontFamily: "var(--font-display)", fontWeight: 500, color: "var(--deep)" }}
                  >
                    {completion.percent}%
                  </span>
                </div>

                {/* 7px and olive → sage, per §2.5. `olive` is not a token; the
                    palette's own olive is `forest`. */}
                <div style={{ height: 7, borderRadius: "var(--radius-pill)", background: "var(--line)", overflow: "hidden" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${completion.percent}%` }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    style={{ height: "100%", background: "linear-gradient(90deg, var(--forest), var(--sage))" }}
                  />
                </div>

                {/* One next action, not a list of what is missing. */}
                <p className="text-sm mt-2.5" style={{ color: "var(--bark)" }}>
                  {completion.next
                    ? t(completion.next)
                    : t("profile.allDone")}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {stats.map((stat) => (
                  <div
                    key={stat.key}
                    className="px-4 py-3 text-center bg-cream border border-line"
                    style={{ borderRadius: "var(--radius-panel)" }}
                  >
                    <p
                      className="text-2xl leading-none"
                      style={{ fontFamily: "var(--font-display)", fontWeight: 500, color: "var(--deep)" }}
                    >
                      {stat.value}
                    </p>
                    <p className="text-[11px] mt-1.5" style={{ color: "var(--bark)" }}>
                      {t(stat.key)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-5 gap-12">
            {/* Left: bio + lifestyle */}
            <div className="md:col-span-3 space-y-10">
              {profile.bio && (
                <section>
                  <h2 className="font-serif text-2xl font-medium text-foreground mb-4">{t("profile.aboutMe")}</h2>
                  <p className="text-muted-foreground text-lg leading-relaxed font-light">{profile.bio}</p>
                </section>
              )}

              {profile.lifestyleTags.length > 0 && (
                <section>
                  <h2 className="font-serif text-2xl font-medium text-foreground mb-4">{t("profile.lifestyle")}</h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.lifestyleTags.map((tag) => {
                      // A tag saved before this list changed has no key; show it as stored.
                      const key = lifestyleTagKey(tag);
                      return (
                        <Badge key={tag} variant="secondary" className="px-4 py-2 rounded-full text-sm bg-secondary text-secondary-foreground font-normal">
                          {key ? t(key) : tag}
                        </Badge>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Compatibility score — mobile placement */}
              {!isOwnProfile && pet && (
                <div className="md:hidden">
                  <h2 className="font-serif text-2xl font-medium text-foreground mb-4">{t("profile.yourMatch")}</h2>
                  <CompatibilityScore input={compatInput} />
                </div>
              )}
            </div>

            {/* Right: pet card + compat score */}
            <div className="md:col-span-2 space-y-6">
              {pet ? (
                <div className="bg-secondary/30 rounded-[2rem] p-6 border border-secondary">
                  <h2 className="font-serif text-2xl font-medium text-foreground mb-6 text-center">{t("profile.meetPet", { name: pet.name })}</h2>
                  {pet.photoUrl && (
                    <div className="aspect-square rounded-2xl overflow-hidden mb-6">
                      <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-border/50">
                      <span className="text-muted-foreground">{t("profile.species")}</span>
                      <span className="font-medium text-foreground">{t(`species.${pet.species}` as TranslationKey)}</span>
                    </div>
                    {pet.breed && (
                      <div className="flex justify-between items-center pb-3 border-b border-border/50">
                        <span className="text-muted-foreground">{t("profile.breed")}</span>
                        <span className="font-medium text-foreground">{pet.breed}</span>
                      </div>
                    )}
                    {pet.ageYears != null && (
                      <div className="flex justify-between items-center pb-3 border-b border-border/50">
                        <span className="text-muted-foreground">{t("profile.age")}</span>
                        <span className="font-medium text-foreground">
                          {tn("profile.petYears", pet.ageYears)}
                        </span>
                      </div>
                    )}
                    {pet.traits.length > 0 && (
                      <div className="pt-2">
                        <span className="text-muted-foreground block mb-2 text-sm">{t("profile.traits")}</span>
                        <div className="flex flex-wrap gap-1">
                          {pet.traits.map((trait) => (
                            <Badge key={trait} variant="outline" className="rounded-full text-xs font-normal border-border bg-background">
                              {trait}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-secondary/30 rounded-[2rem] p-6 border border-secondary text-center">
                  <PawPrint className="w-7 h-7 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-4">
                    {isOwnProfile
                      ? t("profile.noPetOwn")
                      : t("profile.noPetOther", { name: profile.firstName })}
                  </p>
                  {isOwnProfile && (
                    <Link href="/create-profile">
                      <Button variant="outline" className="rounded-full">{t("profile.addPet")}</Button>
                    </Link>
                  )}
                </div>
              )}

              {/* Compatibility score — desktop sidebar */}
              {!isOwnProfile && pet && (
                <div className="hidden md:block">
                  <CompatibilityScore input={compatInput} />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <MatchCelebrationModal
        open={matchOpen}
        profile={{
          id: profile.id,
          name: profile.firstName,
          image: heroImage,
          pet: { name: pet?.name ?? t("profile.theirPet") },
        }}
        onClose={() => setMatchOpen(false)}
      />

      <AlertDialog open={blockOpen} onOpenChange={setBlockOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("profile.blockTitle", { name: profile.firstName })}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("profile.blockBody")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="btn-block-cancel">{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleBlock} data-testid="btn-block-confirm">
              {t("profile.blockConfirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={reportOpen} onOpenChange={setReportOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("profile.reportTitle", { name: profile.firstName })}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("profile.reportBody", { name: profile.firstName })}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-2">
            <Select
              value={reportReason}
              onValueChange={(v) => setReportReason(v as ReportReason)}
            >
              <SelectTrigger className="h-11 rounded-xl" data-testid="select-report-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REPORT_REASONS.map((reason) => (
                  <SelectItem key={reason.value} value={reason.value}>
                    {t(reason.label)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder={t("profile.reportPlaceholder")}
              maxLength={1000}
              className="rounded-xl resize-none"
              rows={3}
              data-testid="input-report-details"
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel data-testid="btn-report-cancel">{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleReport} data-testid="btn-report-confirm">
              {t("profile.sendReport")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
